import { and, eq, inArray } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest, getEducatorSubjectScope } from '@/lib/admin'
import { delBlob, getBlob } from '@/lib/blob'
import { db } from '@/lib/db'
import { learningMaterials } from '@/lib/db/schema'

const folders = new Set(['recordings', 'study', 'papers', 'memos'])
const cleanText = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const { id } = await params
    const body = await request.json()
    const scope = await getEducatorSubjectScope(admin)
    const [existing] = await db.select().from(learningMaterials)
      .where(and(eq(learningMaterials.id, id), scope ? inArray(learningMaterials.subject, scope) : undefined)).limit(1)
    if (!existing) return NextResponse.json({ error: 'Material not found.' }, { status: 404 })

    const title = cleanText(body.title ?? existing.title, 180)
    const subject = cleanText(body.subject ?? existing.subject, 80)
    const type = cleanText(body.type ?? existing.type, 40)
    const term = Number(body.term ?? existing.term)
    const year = Number(body.year ?? existing.year)
    const status = body.status === 'draft' || body.status === 'published' ? body.status : existing.status
    if (!title || !subject || !folders.has(type) || !Number.isInteger(term) || term < 1 || term > 4 || !Number.isInteger(year) || year < 2000 || year > 2200) {
      return NextResponse.json({ error: 'Check the material details and try again.' }, { status: 400 })
    }
    if (scope && !scope.includes(subject)) {
      return NextResponse.json({ error: 'You can only move materials within your allocated subjects.' }, { status: 403 })
    }

    let nextPathname = existing.pathname
    let nextUrl = existing.url
    let nextFileName = existing.fileName
    let nextContentType = existing.contentType
    let nextSize = existing.sizeBytes
    const requestedPathname = cleanText(body.pathname, 512)
    if (requestedPathname && requestedPathname !== existing.pathname) {
      if (!requestedPathname.startsWith(`matriclift/${admin.id}/materials/`)) return NextResponse.json({ error: 'Invalid replacement file.' }, { status: 400 })
      const blob = await getBlob(requestedPathname, { access: 'private' })
      if (!blob) return NextResponse.json({ error: 'The replacement file could not be found.' }, { status: 400 })
      nextPathname = requestedPathname
      nextUrl = blob.blob.url
      nextFileName = cleanText(body.fileName, 255) || existing.fileName
      nextContentType = blob.blob.contentType || existing.contentType
      nextSize = Number(body.sizeBytes) || existing.sizeBytes
    }

    const [updated] = await db.update(learningMaterials).set({
      title,
      description: cleanText(body.description ?? existing.description, 2000),
      subject,
      term,
      type,
      year,
      status,
      educatorName: cleanText(body.educatorName ?? existing.educatorName ?? '', 120) || null,
      pathname: nextPathname,
      url: nextUrl,
      fileName: nextFileName,
      contentType: nextContentType,
      sizeBytes: nextSize,
    }).where(eq(learningMaterials.id, id)).returning()

    if (nextPathname !== existing.pathname) await delBlob(existing.pathname)
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'The material could not be updated.' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  const { id } = await params
  const scope = await getEducatorSubjectScope(admin)
  const [existing] = await db.select({ id: learningMaterials.id, pathname: learningMaterials.pathname })
    .from(learningMaterials)
    .where(and(eq(learningMaterials.id, id), scope ? inArray(learningMaterials.subject, scope) : undefined)).limit(1)
  if (!existing) return NextResponse.json({ error: 'Material not found.' }, { status: 404 })

  await db.delete(learningMaterials).where(eq(learningMaterials.id, id))
  try {
    await delBlob(existing.pathname)
  } catch (error) {
    console.error('MatricLift Blob cleanup failed after material deletion:', error)
  }
  return NextResponse.json({ success: true })
}
