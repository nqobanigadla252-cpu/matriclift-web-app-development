import { desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getSiteAdminFromRequest } from '@/lib/admin'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'

export const runtime = 'nodejs'

const roles = ['admin', 'educator', 'learner'] as const
type Role = (typeof roles)[number]

const publicUser = {
  id: users.id,
  name: users.name,
  email: users.email,
  role: users.role,
  subjects: users.subjects,
  createdAt: users.createdAt,
}

export async function GET(request: Request) {
  const admin = await getSiteAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const rows = await db.select(publicUser).from(users).orderBy(desc(users.createdAt)).limit(200)
    return NextResponse.json(rows.map((row) => ({ ...row, subjects: parseSubjects(row.subjects) })))
  } catch {
    return NextResponse.json({ error: 'Users could not be loaded.' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const admin = await getSiteAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  let body: { name?: string; email?: string; password?: string; role?: string; subjects?: string[] }
  try { body = await request.json() } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const name = body.name?.trim() ?? ''
  const email = body.email?.trim().toLowerCase() ?? ''
  const password = body.password ?? ''
  const role = (roles as readonly string[]).includes(body.role ?? '') ? (body.role as Role) : null
  const subjectList = Array.isArray(body.subjects) ? body.subjects.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim()) : []

  if (!name || name.length > 120) return NextResponse.json({ error: 'Enter the person’s name.' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  if (password.length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })
  if (!role) return NextResponse.json({ error: 'Choose whether this account is a learner, educator or admin.' }, { status: 400 })
  if (role === 'learner' && !subjectList.length) return NextResponse.json({ error: 'Choose at least one subject for the learner.' }, { status: 400 })
  if (role === 'educator' && !subjectList.length) return NextResponse.json({ error: 'Choose at least one subject for the teacher.' }, { status: 400 })

  try {
    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1)
    if (existing) return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 })

    const result = await auth.api.signUpEmail({ body: { name, email, password } })
    const created = result?.user
    if (!created) throw new Error('sign-up failed')

    await db.update(users).set({ role, subjects: subjectList.length ? JSON.stringify(subjectList) : null, updatedAt: new Date() }).where(eq(users.id, created.id))

    const [row] = await db.select(publicUser).from(users).where(eq(users.id, created.id)).limit(1)
    return NextResponse.json({ ...row, subjects: parseSubjects(row.subjects) }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'The account could not be created. Please try again.' }, { status: 500 })
  }
}

export function parseSubjects(value: string | null | undefined): string[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}
