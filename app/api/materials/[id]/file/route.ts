import { and, eq, sql } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { isMatricLiftAdmin } from '@/lib/admin'
import { getBlob } from '@/lib/blob'
import { db } from '@/lib/db'
import { learningMaterials } from '@/lib/db/schema'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: RouteContext) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to open this file.' }, { status: 401 })

  const { id } = await params
  const [material] = await db.select().from(learningMaterials)
    .where(eq(learningMaterials.id, id)).limit(1)
  if (!material) return NextResponse.json({ error: 'File not found.' }, { status: 404 })

  const canViewDraft = material.userId === session.user.id && isMatricLiftAdmin(session.user.email)
  if (material.status !== 'published' && !canViewDraft) return NextResponse.json({ error: 'File not found.' }, { status: 404 })

  const blob = await getBlob(material.pathname, {
    access: 'private',
    ifNoneMatch: request.headers.get('if-none-match') ?? undefined,
  })
  if (!blob) return NextResponse.json({ error: 'File not found.' }, { status: 404 })

  const download = new URL(request.url).searchParams.get('download') === '1'
  const safeName = encodeURIComponent(material.fileName).replaceAll("'", '%27')
  const responseHeaders = new Headers({
    'Content-Type': blob.blob.contentType || material.contentType,
    'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename*=UTF-8''${safeName}`,
    'Cache-Control': 'private, no-cache',
    ETag: blob.blob.etag,
    'X-Content-Type-Options': 'nosniff',
  })

  if (blob.statusCode === 304) return new NextResponse(null, { status: 304, headers: responseHeaders })

  await db.update(learningMaterials)
    .set({ views: sql`${learningMaterials.views} + 1` })
    .where(eq(learningMaterials.id, material.id))
  if (download) {
    await db.update(learningMaterials)
      .set({ downloads: sql`${learningMaterials.downloads} + 1` })
      .where(eq(learningMaterials.id, material.id))
  }

  return new NextResponse(blob.stream as BodyInit, { headers: responseHeaders })
}
