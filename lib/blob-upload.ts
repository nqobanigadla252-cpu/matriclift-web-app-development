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

// Demo mode: without BLOB_READ_WRITE_TOKEN, uploads go to the local
// .demo-blob/ directory via the same handleUploadUrl route (multipart POST).
export async function upload(pathname: string, file: File | Blob, options: UploadOptions): Promise<PutBlobResult> {
  if (process.env.NEXT_PUBLIC_SERVER_UPLOAD === '1') {
    const form = new FormData()
    form.set('pathname', pathname)
    form.set('clientPayload', options.clientPayload ?? '')
    form.set('file', file)
    const response = await fetch(options.handleUploadUrl, { method: 'POST', body: form })
    const body = await response.json().catch(() => null)
    if (!response.ok) throw new Error(body?.error || 'The file could not be uploaded.')
    options.onUploadProgress?.({ loaded: 1, total: 1, percentage: 100 })
    return body as PutBlobResult
  }

  return vercelUpload(pathname, file, options)
}
