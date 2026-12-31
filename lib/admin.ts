import { eq, ilike } from 'drizzle-orm'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { educators, users } from '@/lib/db/schema'

type SessionUser = { id: string; name: string; email: string; role?: string | null }

export function isMatricLiftAdmin(email: string | null | undefined) {
  const allowedEmail = process.env.MATRICLIFT_ADMIN_EMAIL?.trim().toLowerCase()
  return Boolean(allowedEmail && email?.trim().toLowerCase() === allowedEmail)
}

// Full admin: manage users, content, everything. Either the role column says
// 'admin' or the email matches the bootstrap admin env var.
export function isAdminUser(user: SessionUser | null | undefined) {
  return Boolean(user && (user.role === 'admin' || isMatricLiftAdmin(user.email)))
}

// Staff: admin + educators (teachers) can open the portal and manage content.
export function isStaffUser(user: SessionUser | null | undefined) {
  return Boolean(user && (isAdminUser(user) || user.role === 'educator'))
}

export async function getAdminFromRequest(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  return session?.user && isStaffUser(session.user as SessionUser) ? session.user : null
}

export async function getSiteAdminFromRequest(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  return session?.user && isAdminUser(session.user as SessionUser) ? session.user : null
}

export async function getAdminFromPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  const user = session?.user as SessionUser | undefined
  return user && isStaffUser(user) ? { ...user, canManageUsers: isAdminUser(user) } : null
}

export function parseSubjectList(value: string | null | undefined) {
  if (!value) return [] as string[]
  try {
    const parsed = JSON.parse(value) as unknown
    if (Array.isArray(parsed)) return parsed.filter((item): item is string => typeof item === 'string' && Boolean(item.trim())).map((item) => item.trim())
  } catch { /* stored as comma-separated text */ }
  return value.split(',').map((item) => item.trim()).filter(Boolean)
}

// Subjects an educator may work with. Null = unrestricted (admin).
// Source of truth is the educator directory record (what the admin allocated);
// user.subjects is the fallback for accounts without a linked record.
export async function getEducatorSubjectScope(user: SessionUser | null | undefined) {
  if (!user || user.role !== 'educator') return null
  const [record] = await db.select({ subject: educators.subject }).from(educators)
    .where(ilike(educators.email, user.email)).limit(1)
  if (record) return record.subject.split(',').map((item) => item.trim()).filter(Boolean)
  const [row] = await db.select({ subjects: users.subjects }).from(users).where(eq(users.id, user.id)).limit(1)
  return parseSubjectList(row?.subjects)
}

export async function getConfiguredAdminId() {
  const email = process.env.MATRICLIFT_ADMIN_EMAIL?.trim()
  if (!email) return null
  const [admin] = await db.select({ id: users.id }).from(users).where(ilike(users.email, email)).limit(1)
  return admin?.id ?? null
}
