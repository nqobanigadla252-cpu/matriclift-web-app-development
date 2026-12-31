import { desc, inArray } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest, getEducatorSubjectScope } from '@/lib/admin'
import { getBlob } from '@/lib/blob'
import { db } from '@/lib/db'
import { learningMaterials } from '@/lib/db/schema'

const folders = new Set(['recordings', 'study', 'papers', 'memos'])
const contentTypes = new Set([
  'video/mp4',
  'audio/mpeg',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
])

const textValue = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

export async function GET(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  const scope = await getEducatorSubjectScope(admin)
  if (scope && !scope.length) return NextResponse.json([])

  const rows = await db.select().from(learningMaterials)
    .where(scope ? inArray(learningMaterials.subject, scope) : undefined)
    .orderBy(desc(learningMaterials.createdAt))
  return NextResponse.json(rows)
}

export async function POST(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const body = await request.json()
    const title = textValue(body.title, 180)
    const subject = textValue(body.subject, 80)
    const type = textValue(body.type, 40)
    const pathname = textValue(body.pathname, 512)
    const fileName = textValue(body.fileName, 255)
    const contentType = textValue(body.contentType, 150)
    const term = Number(body.term)
    const year = Number(body.year)
    const sizeBytes = Number(body.sizeBytes)
    const status = body.status === 'draft' ? 'draft' : 'published'

    if (!title || !subject || !folders.has(type) || !pathname.startsWith(`matriclift/${admin.id}/materials/`) || !fileName || !contentTypes.has(contentType) || !Number.isInteger(term) || term < 1 || term > 4 || !Number.isInteger(year) || year < 2000 || year > 2200 || !Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > 250 * 1024 * 1024) {
      return NextResponse.json({ error: 'Check the file details and try again.' }, { status: 400 })
    }

    const scope = await getEducatorSubjectScope(admin)
    if (scope && !scope.includes(subject)) {
      return NextResponse.json({ error: 'You can only upload to your allocated subjects.' }, { status: 403 })
    }

    const blob = await getBlob(pathname, { access: 'private' })
    if (!blob) return NextResponse.json({ error: 'The uploaded file could not be found.' }, { status: 400 })

    const [created] = await db.insert(learningMaterials).values({
      id: crypto.randomUUID(),
      title,
      description: textValue(body.description, 2000),
      type,
      subject,
      term,
      fileName,
      pathname,
      url: blob.blob.url,
      contentType: blob.blob.contentType || contentType,
      sizeBytes,
      year,
      createdAt: new Date(),
      userId: admin.id,
      status,
      views: 0,
      downloads: 0,
      educatorName: textValue(body.educatorName, 120) || null,
    }).returning()

    return NextResponse.json(created, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'The material could not be saved.' }, { status: 500 })
  }
}
