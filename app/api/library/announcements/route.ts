import { and, desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getConfiguredAdminId } from '@/lib/admin'
import { db } from '@/lib/db'
import { announcements } from '@/lib/db/schema'

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to view announcements.' }, { status: 401 })

  try {
    const ownerId = await getConfiguredAdminId()
    if (!ownerId) return NextResponse.json({ initialized: false, items: [] })
    const rows = await db.select({ id: announcements.id, title: announcements.title, body: announcements.body, status: announcements.status, createdAt: announcements.createdAt })
      .from(announcements)
      .where(and(eq(announcements.userId, ownerId), eq(announcements.status, 'published')))
      .orderBy(desc(announcements.createdAt))
    return NextResponse.json({ initialized: rows.length > 0, items: rows })
  } catch {
    return NextResponse.json({ error: 'Announcements could not be loaded.' }, { status: 500 })
  }
}
