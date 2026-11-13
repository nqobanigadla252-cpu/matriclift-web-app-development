import { handleUpload } from '@vercel/blob/client'
import { NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/admin'

const materialTypes = [
  'video/mp4',
  'audio/mpeg',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
]

export async function POST(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const body = await request.json()
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const metadata = JSON.parse(clientPayload ?? '{}') as { purpose?: string }
        const purpose = metadata.purpose === 'educator-photo' ? 'educators' : 'materials'
        const allowedPrefix = `matriclift/${admin.id}/${purpose}/`
        if (!pathname.startsWith(allowedPrefix)) throw new Error('Invalid upload path')

        return {
          access: 'private',
          addRandomSuffix: true,
          allowedContentTypes: purpose === 'educators' ? ['image/jpeg', 'image/png'] : materialTypes,
          maximumSizeInBytes: purpose === 'educators' ? 5 * 1024 * 1024 : 250 * 1024 * 1024,
          tokenPayload: JSON.stringify({ userId: admin.id, purpose }),
        }
      },
    })

    return NextResponse.json(response)
  } catch {
    return NextResponse.json({ error: 'The upload could not be authorized. Please try again.' }, { status: 400 })
  }
}
