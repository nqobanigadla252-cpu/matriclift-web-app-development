import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getSiteAdminFromRequest } from '@/lib/admin'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { parseSubjects } from '../route'

export const runtime = 'nodejs'

const roles = ['admin', 'educator', 'learner'] as const

const publicUser = {
  id: users.id,
  name: users.name,
  email: users.email,
  role: users.role,
  subjects: users.subjects,
  createdAt: users.createdAt,
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getSiteAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })
  const { id } = await params

  let body: { role?: string; subjects?: string[] }
  try { body = await request.json() } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const updates: Partial<{ role: string; subjects: string | null; updatedAt: Date }> = { updatedAt: new Date() }
  if (body.role !== undefined) {
    if (!(roles as readonly string[]).includes(body.role)) return NextResponse.json({ error: 'Unknown role.' }, { status: 400 })
    if (id === admin.id && body.role !== 'admin') return NextResponse.json({ error: 'You cannot remove your own admin access.' }, { status: 400 })
    updates.role = body.role
  }
  if (body.subjects !== undefined) {
    const list = Array.isArray(body.subjects) ? body.subjects.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim()) : []
    updates.subjects = list.length ? JSON.stringify(list) : null
  }

  try {
    const [row] = await db.update(users).set(updates).where(eq(users.id, id)).returning(publicUser)
    if (!row) return NextResponse.json({ error: 'User not found.' }, { status: 404 })
    return NextResponse.json({ ...row, subjects: parseSubjects(row.subjects) })
  } catch {
    return NextResponse.json({ error: 'The user could not be updated.' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getSiteAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })
  const { id } = await params

  if (id === admin.id) return NextResponse.json({ error: 'You cannot delete your own account.' }, { status: 400 })

  try {
    const [row] = await db.delete(users).where(eq(users.id, id)).returning({ id: users.id })
    if (!row) return NextResponse.json({ error: 'User not found.' }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'The user could not be deleted.' }, { status: 500 })
  }
}
