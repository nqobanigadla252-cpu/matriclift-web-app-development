'use client'

import { type PutBlobResult } from '@vercel/blob'
import { upload as vercelUpload } from '@vercel/blob/client'

type UploadOptions = {
  access: 'public' | 'private'
  handleUploadUrl: string
  clientPayload?: string
  onUploadProgress?: (event: { loaded: number; total: number; percentage: number }) => void
  multipart?: boolean
}

const CHUNK_SIZE = 1024 * 1024
const MAX_CHUNK_FAILURES = 10

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Server-storage mode: create a resumable (TUS) upload on Supabase via the API,
// then send the file in small chunks through the API. Each chunk is retried
// independently and the true offset is re-read after failures, so a reset or
// flaky connection loses at most one slice — never the whole file.
export async function upload(pathname: string, file: File | Blob, options: UploadOptions): Promise<PutBlobResult> {
  if (process.env.NEXT_PUBLIC_SERVER_UPLOAD === '1') {
    const meta = await fetch(options.handleUploadUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'tus-create',
        pathname,
        clientPayload: options.clientPayload ?? '',
        contentType: file.type || 'application/octet-stream',
        size: file.size,
      }),
    })
    const metaBody = await meta.json().catch(() => null)
    if (!meta.ok) throw new Error(metaBody?.error || 'The file could not be uploaded.')
    const uploadUrl = metaBody.uploadUrl as string

    let offset = 0
    let failures = 0
    while (offset < file.size) {
      const data = file.slice(offset, Math.min(offset + CHUNK_SIZE, file.size))
      const result = await fetch(options.handleUploadUrl, {
        method: 'POST',
        headers: {
          'x-upload-mode': 'tus-chunk',
          'x-upload-url': uploadUrl,
          'x-upload-offset': String(offset),
          'Content-Type': 'application/octet-stream',
        },
        body: data,
      }).then((r) => r.json().then((body) => ({ ok: r.ok, body }))).catch(() => null)

      if (result?.ok && typeof result.body?.offset === 'number') {
        offset = result.body.offset
        failures = 0
        options.onUploadProgress?.({ loaded: offset, total: file.size, percentage: Math.round((offset / file.size) * 100) })
        continue
      }

      failures += 1
      if (failures > MAX_CHUNK_FAILURES) throw new Error('The upload was interrupted too many times. Check your connection and try again.')
      await sleep(600 * failures)

      // The server may have saved bytes before the connection dropped —
      // resync the offset so no chunk is sent twice.
      const head = await fetch(options.handleUploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'tus-head', uploadUrl }),
      }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
      if (Number.isInteger(head?.offset) && head.offset >= 0) offset = Math.min(head.offset, file.size)
    }

    const storedPath = metaBody.pathname as string
    const url = `/demo-blob/${storedPath}`
    return {
      url,
      downloadUrl: url,
      pathname: storedPath,
      contentType: file.type || 'application/octet-stream',
      contentDisposition: `inline; filename="${encodeURIComponent('name' in file ? (file as File).name : storedPath)}"`,
    } as PutBlobResult
  }

  return vercelUpload(pathname, file, options)
}
