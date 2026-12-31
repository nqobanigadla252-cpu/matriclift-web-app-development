import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/admin'
import { delBlob, getBlob } from '@/lib/blob'
import { db } from '@/lib/db'
import { educators } from '@/lib/db/schema'
import { cleanEducatorInput } from '@/lib/educator-validation'

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const { id } = await params
    const body = await request.json() as Record<string, unknown>
    const values = cleanEducatorInput(body, admin.id)
    if (!values) return NextResponse.json({ error: 'Check the educator details and try again.' }, { status: 400 })

    const [existing] = await db.select().from(educators)
      .where(eq(educators.id, id)).limit(1)
    if (!existing) return NextResponse.json({ error: 'Educator not found.' }, { status: 404 })

    if (values.photo && values.photo !== existing.photo && !(await getBlob(values.photo, { access: 'private' }))) {
      return NextResponse.json({ error: 'The educator photo could not be found.' }, { status: 400 })
    }

    const [updated] = await db.update(educators).set(values)
      .where(eq(educators.id, id)).returning()

    if (existing.photo && existing.photo !== updated.photo) {
      try { await delBlob(existing.photo) } catch (error) { console.error('MatricLift educator photo cleanup failed:', error) }
    }
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'The educator could not be updated.' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  const { id } = await params
  const [existing] = await db.select({ id: educators.id, photo: educators.photo }).from(educators)
    .where(eq(educators.id, id)).limit(1)
  if (!existing) return NextResponse.json({ error: 'Educator not found.' }, { status: 404 })

  await db.delete(educators).where(eq(educators.id, id))
  if (existing.photo) {
    try { await delBlob(existing.photo) } catch (error) { console.error('MatricLift educator photo cleanup failed:', error) }
  }
  return NextResponse.json({ success: true })
}
