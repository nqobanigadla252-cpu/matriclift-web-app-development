import { desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/admin'
import { db } from '@/lib/db'
import { announcements } from '@/lib/db/schema'

const textValue = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

export async function GET(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const rows = await db.select().from(announcements)
      .where(eq(announcements.userId, admin.id))
      .orderBy(desc(announcements.createdAt))
    return NextResponse.json(rows)
  } catch {
    return NextResponse.json({ error: 'Announcements could not be loaded.' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const body = await request.json() as Record<string, unknown>
    const title = textValue(body.title, 120)
    const content = textValue(body.body, 2000)
    const status = body.status === 'draft' ? 'draft' : 'published'
    if (!title || !content) return NextResponse.json({ error: 'Add a title and announcement message.' }, { status: 400 })

    const [created] = await db.insert(announcements).values({
      id: crypto.randomUUID(),
      userId: admin.id,
      title,
      body: content,
      status,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning()
    return NextResponse.json(created, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'The announcement could not be saved.' }, { status: 500 })
  }
}
