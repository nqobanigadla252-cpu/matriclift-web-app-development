import { and, desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/admin'
import { db } from '@/lib/db'
import { educators } from '@/lib/db/schema'
import { cleanEducatorInput } from '@/lib/educator-validation'

export async function GET(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  const rows = await db.select().from(educators)
    .where(eq(educators.userId, admin.id))
    .orderBy(desc(educators.createdAt))

  return NextResponse.json(rows)
}

export async function POST(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const body = await request.json() as Record<string, unknown>
    const values = cleanEducatorInput(body, admin.id)
    if (!values) return NextResponse.json({ error: 'Check the educator details and try again.' }, { status: 400 })

    if (values.photo) {
      const { get } = await import('@vercel/blob')
      if (!(await get(values.photo, { access: 'private' }))) return NextResponse.json({ error: 'The educator photo could not be found.' }, { status: 400 })
    }

    const [created] = await db.insert(educators).values({
      ...values,
      userId: admin.id,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    }).returning()
    return NextResponse.json(created, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'The educator could not be saved.' }, { status: 500 })
  }
}
