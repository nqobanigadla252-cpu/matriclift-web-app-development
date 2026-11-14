import { and, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/admin'
import { db } from '@/lib/db'
import { announcements } from '@/lib/db/schema'

const textValue = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const { id } = await params
    const body = await request.json() as Record<string, unknown>
    const title = textValue(body.title, 120)
    const content = textValue(body.body, 2000)
    const status = body.status === 'draft' ? 'draft' : body.status === 'published' ? 'published' : ''
    if (!title || !content || !status) return NextResponse.json({ error: 'Check the announcement details and status.' }, { status: 400 })

    const [updated] = await db.update(announcements)
      .set({ title, body: content, status, updatedAt: new Date() })
      .where(and(eq(announcements.id, id), eq(announcements.userId, admin.id)))
      .returning()
    if (!updated) return NextResponse.json({ error: 'Announcement not found.' }, { status: 404 })
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'The announcement could not be updated.' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const { id } = await params
    const [deleted] = await db.delete(announcements)
      .where(and(eq(announcements.id, id), eq(announcements.userId, admin.id)))
      .returning({ id: announcements.id })
    if (!deleted) return NextResponse.json({ error: 'Announcement not found.' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'The announcement could not be deleted.' }, { status: 500 })
  }
}
