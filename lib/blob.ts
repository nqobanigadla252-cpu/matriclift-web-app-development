import { createReadStream } from 'node:fs'
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'

// Storage backends, in priority order:
//   1. Vercel Blob           — when BLOB_READ_WRITE_TOKEN is set
//   2. Supabase Storage      — when SUPABASE_URL + SUPABASE_SECRET_KEY are set
//   3. Local .demo-blob/ dir — otherwise
export const usesServerStorage = !process.env.BLOB_READ_WRITE_TOKEN
const usesSupabase = usesServerStorage && Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY)

const supabaseUrl = (process.env.SUPABASE_URL ?? '').replace(/\/$/, '')
const supabaseKey = process.env.SUPABASE_SECRET_KEY ?? ''
const bucket = 'matriclift'

const storageUrl = (pathname: string) =>
  `${supabaseUrl}/storage/v1/object/${bucket}/${pathname.split('/').map(encodeURIComponent).join('/')}`

const storageHeaders = (extra: Record<string, string> = {}) => ({
  apikey: supabaseKey,
  Authorization: `Bearer ${supabaseKey}`,
  ...extra,
})

// The connection to *.supabase.co intermittently resets on some networks,
// so storage calls retry a few times before failing.
const withRetry = async <T>(fn: () => Promise<T>, attempts = 4): Promise<T> => {
  let lastError: unknown
  for (let i = 0; i < attempts; i++) {
    try { return await fn() } catch (error) {
      lastError = error
      await new Promise((resolve) => setTimeout(resolve, 400 * (i + 1)))
    }
  }
  throw lastError
}

export async function ensureStorage() {
  if (!usesSupabase) return
  const check = await withRetry(() => fetch(`${supabaseUrl}/storage/v1/bucket/${bucket}`, { headers: storageHeaders() }))
  if (check.ok) return
  const created = await withRetry(() => fetch(`${supabaseUrl}/storage/v1/bucket`, {
    method: 'POST',
    headers: storageHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ id: bucket, name: bucket, public: false, fileSizeLimit: 50 * 1024 * 1024 }),
  }))
  if (!created.ok) console.error('MatricLift storage bucket could not be created:', await created.text())
}

const rootDir = path.join(process.cwd(), '.demo-blob')
const metaFile = path.join(rootDir, '.meta.json')
type BlobMeta = Record<string, { contentType: string }>

const filePath = (pathname: string) => {
  const resolved = path.join(rootDir, pathname)
  if (!resolved.startsWith(rootDir + path.sep)) throw new Error('Invalid blob path')
  return resolved
}
const readMeta = async (): Promise<BlobMeta> =>
  JSON.parse(await readFile(metaFile, 'utf8').catch(() => '{}')) as BlobMeta
const writeMeta = (meta: BlobMeta) =>
  mkdir(rootDir, { recursive: true }).then(() => writeFile(metaFile, JSON.stringify(meta)))

// Resumable (TUS) uploads: the browser sends the file in small chunks through
// our API, and the server relays each slice to Supabase. Slow or reset-prone
// connections only ever lose one small chunk — never the whole file — and the
// API body stays far below the ~4.5 MB serverless request limit.
const resumableBase = `${supabaseUrl}/storage/v1/upload/resumable`

export async function createResumableUpload(pathname: string, size: number, contentType: string) {
  const meta = (value: string) => Buffer.from(value).toString('base64')
  const response = await withRetry(() => fetch(resumableBase, {
    method: 'POST',
    headers: storageHeaders({
      'Tus-Resumable': '1.0.0',
      'Upload-Length': String(size),
      'x-upsert': 'true',
      'Upload-Metadata': `bucketName ${meta(bucket)},objectName ${meta(pathname)},contentType ${meta(contentType)},cacheControl ${meta('3600')}`,
    }),
  }))
  if (!response.ok) throw new Error(`Resumable upload could not be created: ${await response.text()}`)
  const location = response.headers.get('Location') ?? ''
  if (!location) throw new Error('Resumable upload returned no upload URL.')
  return location.startsWith('http') ? location : `${supabaseUrl}${location.startsWith('/storage') ? '' : '/storage/v1'}${location}`
}

export async function resumableOffset(uploadUrl: string) {
  if (!uploadUrl.startsWith(`${resumableBase}/`)) throw new Error('Invalid upload URL.')
  const response = await withRetry(() => fetch(uploadUrl, { method: 'HEAD', headers: storageHeaders({ 'Tus-Resumable': '1.0.0' }) }))
  if (!response.ok) throw new Error(`Could not read upload offset (${response.status})`)
  return Number(response.headers.get('Upload-Offset') ?? 0)
}

export async function uploadResumableChunk(uploadUrl: string, offset: number, data: Buffer) {
  if (!uploadUrl.startsWith(`${resumableBase}/`)) throw new Error('Invalid upload URL.')
  const response = await fetch(uploadUrl, {
    method: 'PATCH',
    headers: storageHeaders({
      'Tus-Resumable': '1.0.0',
      'Upload-Offset': String(offset),
      'Content-Type': 'application/offset+octet-stream',
    }),
    body: new Uint8Array(data),
  })
  if (response.status === 409) return resumableOffset(uploadUrl)
  if (response.status !== 204) throw new Error(`Chunk upload failed (${response.status})`)
  return offset + data.length
}

export async function putBlob(pathname: string, data: Buffer, contentType: string) {
  if (usesSupabase) {
    const response = await withRetry(() => fetch(storageUrl(pathname), {
      method: 'POST',
      headers: storageHeaders({ 'Content-Type': contentType, 'x-upsert': 'true' }),
      body: new Uint8Array(data),
    }))
    if (!response.ok) throw new Error(`Storage upload failed: ${await response.text()}`)
    return
  }

  await mkdir(path.dirname(filePath(pathname)), { recursive: true })
  await writeFile(filePath(pathname), data)
  const meta = await readMeta()
  meta[pathname] = { contentType }
  await writeMeta(meta)
}

type BlobGetResult = {
  blob: { url: string; contentType: string; etag: string; size: number }
  stream: ReadableStream | null
  statusCode: number
} | null

export async function getBlob(
  pathname: string,
  options: { access: 'private' | 'public'; ifNoneMatch?: string },
): Promise<BlobGetResult> {
  if (!usesServerStorage) {
    const { get } = await import('@vercel/blob')
    return get(pathname, options) as Promise<BlobGetResult>
  }

  if (usesSupabase) {
    const response = await withRetry(() => fetch(storageUrl(pathname), {
      headers: storageHeaders(options.ifNoneMatch ? { 'if-none-match': options.ifNoneMatch } : {}),
    }))
    if (response.status === 404) return null
    const etag = response.headers.get('etag') ?? ''
    const contentType = response.headers.get('content-type') || 'application/octet-stream'
    const size = Number(response.headers.get('content-length')) || 0
    const blob = { url: `/demo-blob/${pathname}`, contentType, etag, size }
    if (response.status === 304) return { blob, stream: null, statusCode: 304 }
    if (!response.ok || !response.body) return null
    return { blob, stream: response.body, statusCode: 200 }
  }

  try {
    const file = filePath(pathname)
    const info = await stat(file)
    const meta = await readMeta()
    const contentType = meta[pathname]?.contentType || 'application/octet-stream'
    const etag = `"local-${info.mtimeMs.toString(36)}-${info.size}"`
    const blob = { url: `/demo-blob/${pathname}`, contentType, etag, size: info.size }
    if (options.ifNoneMatch === etag) return { blob, stream: null, statusCode: 304 }
    return { blob, stream: Readable.toWeb(createReadStream(file)) as ReadableStream, statusCode: 200 }
  } catch {
    return null
  }
}

export async function delBlob(pathname: string) {
  if (!usesServerStorage) {
    const { del } = await import('@vercel/blob')
    return del(pathname)
  }

  if (usesSupabase) {
    const response = await withRetry(() => fetch(storageUrl(pathname), { method: 'DELETE', headers: storageHeaders() }))
    if (!response.ok && response.status !== 404) throw new Error(`Storage delete failed: ${await response.text()}`)
    return
  }

  const meta = await readMeta()
  delete meta[pathname]
  await writeMeta(meta).catch(() => {})
  await rm(filePath(pathname), { force: true })
}
