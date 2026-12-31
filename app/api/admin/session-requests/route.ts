import { desc, inArray } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest, getEducatorSubjectScope } from '@/lib/admin'
import { db } from '@/lib/db'
import { sessionRequests } from '@/lib/db/schema'

export async function GET(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  const scope = await getEducatorSubjectScope(admin)
  if (scope && !scope.length) return NextResponse.json([])

  try {
    const rows = await db.select().from(sessionRequests)
      .where(scope ? inArray(sessionRequests.subject, scope) : undefined)
      .orderBy(desc(sessionRequests.createdAt))
      .limit(100)
    return NextResponse.json(rows)
  } catch {
    return NextResponse.json({ error: 'Session requests could not be loaded.' }, { status: 500 })
  }
}
