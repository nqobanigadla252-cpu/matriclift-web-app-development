import { ilike } from 'drizzle-orm'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'

export function isMatricLiftAdmin(email: string | null | undefined) {
  const allowedEmail = process.env.MATRICLIFT_ADMIN_EMAIL?.trim().toLowerCase()
  return Boolean(allowedEmail && email?.trim().toLowerCase() === allowedEmail)
}

export async function getAdminFromRequest(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  return session?.user && isMatricLiftAdmin(session.user.email) ? session.user : null
}

export async function getAdminFromPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  return session?.user && isMatricLiftAdmin(session.user.email) ? session.user : null
}

export async function getConfiguredAdminId() {
  const email = process.env.MATRICLIFT_ADMIN_EMAIL?.trim()
  if (!email) return null
  const [admin] = await db.select({ id: users.id }).from(users).where(ilike(users.email, email)).limit(1)
  return admin?.id ?? null
}
