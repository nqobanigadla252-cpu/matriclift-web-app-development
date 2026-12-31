import { and, eq } from 'drizzle-orm'
import { hashPassword } from 'better-auth/crypto'
import { NextResponse } from 'next/server'
import { getSiteAdminFromRequest } from '@/lib/admin'
import { db } from '@/lib/db'
import { accounts, sessions, users } from '@/lib/db/schema'

export const runtime = 'nodejs'

// Admin-initiated password reset: sets a new password on the account and
// signs the user out everywhere so the new password takes effect immediately.
export async function POST(request: Request) {
  const admin = await getSiteAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  let body: { email?: string; userId?: string; password?: string }
  try { body = await request.json() } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const password = body.password ?? ''
  if (password.length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })

  try {
    const [target] = body.userId
      ? await db.select({ id: users.id, email: users.email }).from(users).where(eq(users.id, body.userId)).limit(1)
      : body.email
        ? await db.select({ id: users.id, email: users.email }).from(users).where(eq(users.email, body.email.trim().toLowerCase())).limit(1)
        : []
    if (!target) return NextResponse.json({ error: 'No account matches that user or email.' }, { status: 404 })

    const hashed = await hashPassword(password)
    const [credential] = await db.select({ id: accounts.id }).from(accounts)
      .where(and(eq(accounts.userId, target.id), eq(accounts.providerId, 'credential'))).limit(1)

    if (credential) {
      await db.update(accounts).set({ password: hashed, updatedAt: new Date() }).where(eq(accounts.id, credential.id))
    } else {
      await db.insert(accounts).values({
        id: crypto.randomUUID(),
        accountId: target.id,
        providerId: 'credential',
        userId: target.id,
        password: hashed,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    }

    await db.delete(sessions).where(eq(sessions.userId, target.id))
    return NextResponse.json({ success: true, email: target.email })
  } catch {
    return NextResponse.json({ error: 'The password could not be reset. Please try again.' }, { status: 500 })
  }
}
