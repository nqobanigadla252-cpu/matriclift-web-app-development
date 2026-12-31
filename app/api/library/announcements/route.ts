import { desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { announcements } from '@/lib/db/schema'

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to view announcements.' }, { status: 401 })

  try {
    const rows = await db.select({ id: announcements.id, title: announcements.title, body: announcements.body, status: announcements.status, createdAt: announcements.createdAt })
      .from(announcements)
      .where(eq(announcements.status, 'published'))
      .orderBy(desc(announcements.createdAt))
      .limit(12)
    return NextResponse.json({ initialized: rows.length > 0, items: rows })
  } catch {
    return NextResponse.json({ error: 'Announcements could not be loaded.' }, { status: 500 })
  }
}
