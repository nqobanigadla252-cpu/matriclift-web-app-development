import { desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/admin'
import { db } from '@/lib/db'
import { sessionRequests } from '@/lib/db/schema'

export async function GET(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const rows = await db.select().from(sessionRequests)
      .where(eq(sessionRequests.userId, admin.id))
      .orderBy(desc(sessionRequests.createdAt))
      .limit(100)
    return NextResponse.json(rows)
  } catch {
    return NextResponse.json({ error: 'Session requests could not be loaded.' }, { status: 500 })
  }
}
