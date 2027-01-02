import { handleUpload } from '@vercel/blob/client'
import { NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/admin'
import { createSignedUpload, putBlob, usesServerStorage } from '@/lib/blob'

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
    if (usesServerStorage && request.headers.get('content-type')?.includes('application/json')) {
      const body = await request.json() as { mode?: string; pathname?: string; clientPayload?: string; contentType?: string; size?: number }
      if (body.mode !== 'signed') return NextResponse.json({ error: 'Unsupported upload request.' }, { status: 400 })

      const rules = rulesFor(admin.id, String(body.pathname ?? ''), body.clientPayload ?? null)
      if (!rules.allowedContentTypes.includes(String(body.contentType)) || !body.size || body.size > rules.maximumSizeInBytes) {
        return NextResponse.json({ error: 'This file type or size is not allowed.' }, { status: 400 })
      }

      const signedUrl = await createSignedUpload(String(body.pathname))
      return NextResponse.json({ signedUrl, pathname: body.pathname })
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
