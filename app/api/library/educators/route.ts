import { asc, count, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { educators } from '@/lib/db/schema'

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to view educators.' }, { status: 401 })

  const [countResult] = await db.select({ total: count() }).from(educators)
  const rows = await db.select().from(educators)
    .where(eq(educators.visible, true))
    .orderBy(asc(educators.name))

  return NextResponse.json({
    initialized: Number(countResult.total) > 0,
    items: rows.map(({ photo, userId: _userId, ...educator }) => ({
      ...educator,
      photoUrl: photo ? `/api/educators/${encodeURIComponent(educator.id)}/photo` : null,
    })),
  })
}
