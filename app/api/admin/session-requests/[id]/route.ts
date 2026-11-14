import { and, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/admin'
import { db } from '@/lib/db'
import { sessionRequests } from '@/lib/db/schema'

const statuses = new Set(['new', 'contacted', 'scheduled', 'closed'])

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const { id } = await params
    const body = await request.json() as Record<string, unknown>
    if (typeof body.status !== 'string' || !statuses.has(body.status)) {
      return NextResponse.json({ error: 'Choose a valid request status.' }, { status: 400 })
    }

    const [updated] = await db.update(sessionRequests)
      .set({ status: body.status, updatedAt: new Date() })
      .where(and(eq(sessionRequests.id, id), eq(sessionRequests.userId, admin.id)))
      .returning()

    if (!updated) return NextResponse.json({ error: 'Session request not found.' }, { status: 404 })
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'The request status could not be updated.' }, { status: 500 })
  }
}
