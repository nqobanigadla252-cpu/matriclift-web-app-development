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

// Server-storage mode: ask the API for a one-time Supabase signed upload URL,
// then PUT the file straight to storage — bytes never pass through our server,
// so large uploads stay reliable and do not hit request-body limits.
export async function upload(pathname: string, file: File | Blob, options: UploadOptions): Promise<PutBlobResult> {
  if (process.env.NEXT_PUBLIC_SERVER_UPLOAD === '1') {
    const meta = await fetch(options.handleUploadUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'signed',
        pathname,
        clientPayload: options.clientPayload ?? '',
        contentType: file.type || 'application/octet-stream',
        size: file.size,
      }),
    })
    const metaBody = await meta.json().catch(() => null)
    if (!meta.ok) throw new Error(metaBody?.error || 'The file could not be uploaded.')

    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('PUT', metaBody.signedUrl as string)
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          options.onUploadProgress?.({ loaded: event.loaded, total: event.total, percentage: Math.round((event.loaded / event.total) * 100) })
        }
      }
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) resolve()
        else reject(new Error(`Upload failed (${xhr.status}). The file may be bigger than the 50 MB storage limit.`))
      }
      xhr.onerror = () => reject(new Error('The upload was interrupted. Check your connection and try again.'))
      xhr.send(file)
    })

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
