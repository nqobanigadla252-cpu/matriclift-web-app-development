import { and, count, eq, ne, sum } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/admin'
import { db } from '@/lib/db'
import { learningMaterials, sessionRequests, users } from '@/lib/db/schema'

export async function GET(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const [learnerResult, fileResult, downloadResult, requestResult] = await Promise.all([
      db.select({ total: count() }).from(users).where(ne(users.email, admin.email)),
      db.select({ total: count() }).from(learningMaterials).where(eq(learningMaterials.userId, admin.id)),
      db.select({ total: sum(learningMaterials.downloads) }).from(learningMaterials).where(eq(learningMaterials.userId, admin.id)),
      db.select({ total: count() }).from(sessionRequests).where(and(eq(sessionRequests.userId, admin.id), eq(sessionRequests.status, 'new'))),
    ])

    return NextResponse.json({
      totalLearners: Number(learnerResult[0]?.total ?? 0),
      totalFiles: Number(fileResult[0]?.total ?? 0),
      totalDownloads: Number(downloadResult[0]?.total ?? 0),
      newSessionRequests: Number(requestResult[0]?.total ?? 0),
      updatedAt: new Date().toISOString(),
    })
  } catch {
    return NextResponse.json({ error: 'Dashboard statistics could not be loaded.' }, { status: 500 })
  }
}
