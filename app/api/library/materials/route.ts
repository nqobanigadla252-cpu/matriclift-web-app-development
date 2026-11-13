import { count, desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { learningMaterials } from '@/lib/db/schema'

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to view learning materials.' }, { status: 401 })

  const [countResult] = await db.select({ total: count() }).from(learningMaterials)
  const rows = await db.select().from(learningMaterials)
    .where(eq(learningMaterials.status, 'published'))
    .orderBy(desc(learningMaterials.createdAt))

  return NextResponse.json({
    initialized: Number(countResult.total) > 0,
    items: rows.map(({ pathname: _pathname, url: _privateUrl, userId: _userId, ...material }) => ({
      ...material,
      url: `/api/materials/${encodeURIComponent(material.id)}/file`,
    })),
  })
}
