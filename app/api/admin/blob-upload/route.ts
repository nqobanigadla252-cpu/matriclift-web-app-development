import { handleUpload } from '@vercel/blob/client'
import { NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/admin'
import { createResumableUpload, putBlob, resumableOffset, uploadResumableChunk, usesServerStorage } from '@/lib/blob'

const materialTypes = [
  'video/mp4',
  'audio/mpeg',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
]

const rulesFor = (adminId: string, pathname: string, clientPayload: string | null) => {
  const metadata = JSON.parse(clientPayload ?? '{}') as { purpose?: string }
  const purpose = metadata.purpose === 'educator-photo' ? 'educators' : 'materials'
  const allowedPrefix = `matriclift/${adminId}/${purpose}/`
  if (!pathname.startsWith(allowedPrefix)) throw new Error('Invalid upload path')

  return {
    allowedContentTypes: purpose === 'educators' ? ['image/jpeg', 'image/png'] : materialTypes,
    maximumSizeInBytes: purpose === 'educators' ? 5 * 1024 * 1024 : 50 * 1024 * 1024,
  }
}

export async function POST(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    if (usesServerStorage && request.headers.get('x-upload-mode') === 'tus-chunk') {
      const uploadUrl = String(request.headers.get('x-upload-url') ?? '')
      const offset = Number(request.headers.get('x-upload-offset') ?? '0')
      const data = Buffer.from(await request.arrayBuffer())
      if (!data.length || data.length > 8 * 1024 * 1024 || !Number.isInteger(offset) || offset < 0) {
        return NextResponse.json({ error: 'Invalid upload chunk.' }, { status: 400 })
      }
      try {
        const nextOffset = await uploadResumableChunk(uploadUrl, offset, data)
        return NextResponse.json({ offset: nextOffset })
      } catch {
        const real = await resumableOffset(uploadUrl).catch(() => null)
        return NextResponse.json({ error: 'The chunk could not be saved.', offset: real }, { status: 502 })
      }
    }

    if (usesServerStorage && request.headers.get('content-type')?.includes('application/json')) {
      const body = await request.json() as { mode?: string; pathname?: string; clientPayload?: string; contentType?: string; size?: number; uploadUrl?: string }

      if (body.mode === 'tus-head') {
        const offset = await resumableOffset(String(body.uploadUrl ?? ''))
        return NextResponse.json({ offset })
      }

      if (body.mode !== 'tus-create') return NextResponse.json({ error: 'Unsupported upload request.' }, { status: 400 })

      const rules = rulesFor(admin.id, String(body.pathname ?? ''), body.clientPayload ?? null)
      if (!rules.allowedContentTypes.includes(String(body.contentType)) || !body.size || body.size > rules.maximumSizeInBytes) {
        return NextResponse.json({ error: 'This file type or size is not allowed.' }, { status: 400 })
      }

      const uploadUrl = await createResumableUpload(String(body.pathname), Number(body.size), String(body.contentType))
      return NextResponse.json({ uploadUrl, pathname: body.pathname })
    }

    if (usesServerStorage && request.headers.get('content-type')?.includes('multipart/form-data')) {
      const form = await request.formData()
      const pathname = String(form.get('pathname') ?? '')
      const file = form.get('file')
      if (!(file instanceof File) || !file.size) return NextResponse.json({ error: 'Choose a file to upload.' }, { status: 400 })

      const rules = rulesFor(admin.id, pathname, form.get('clientPayload') as string | null)
      if (!rules.allowedContentTypes.includes(file.type) || file.size > rules.maximumSizeInBytes) {
        return NextResponse.json({ error: 'This file type or size is not allowed.' }, { status: 400 })
      }

      await putBlob(pathname, Buffer.from(await file.arrayBuffer()), file.type)
      const url = `/demo-blob/${pathname}`
      return NextResponse.json({
        type: 'blob.generate-client-token-completed',
        url,
        downloadUrl: url,
        pathname,
        contentType: file.type,
        contentDisposition: `inline; filename="${encodeURIComponent(file.name)}"`,
      })
    }

    const body = await request.json()
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => ({
        access: 'private',
        addRandomSuffix: true,
        tokenPayload: JSON.stringify({ userId: admin.id }),
        ...rulesFor(admin.id, pathname, clientPayload ?? null),
      }),
    })

    return NextResponse.json(response)
  } catch (error) {
    console.error('blob-upload error:', error)
    return NextResponse.json({ error: 'The upload could not be authorized. Please try again.' }, { status: 400 })
  }
}
