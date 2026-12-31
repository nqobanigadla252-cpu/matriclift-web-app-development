import { and, eq, inArray } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest, getEducatorSubjectScope } from '@/lib/admin'
import { db } from '@/lib/db'
import { sessionRequests } from '@/lib/db/schema'

const statuses = new Set(['new', 'contacted', 'scheduled', 'closed'])
const textValue = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

type RouteContext = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, { params }: RouteContext) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const { id } = await params
    const body = await request.json() as Record<string, unknown>

    const updates: Partial<typeof sessionRequests.$inferInsert> = { updatedAt: new Date() }
    if (body.status !== undefined) {
      if (typeof body.status !== 'string' || !statuses.has(body.status)) {
        return NextResponse.json({ error: 'Choose a valid request status.' }, { status: 400 })
      }
      updates.status = body.status
    }
    if (body.meetingLink !== undefined) updates.meetingLink = textValue(body.meetingLink, 500) || null
    if (body.educatorReply !== undefined) updates.educatorReply = textValue(body.educatorReply, 1200) || null
    if (Object.keys(updates).length === 1) {
      return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 })
    }

    const scope = await getEducatorSubjectScope(admin)
    const [updated] = await db.update(sessionRequests)
      .set(updates)
      .where(and(eq(sessionRequests.id, id), scope ? inArray(sessionRequests.subject, scope) : undefined))
      .returning()

    if (!updated) return NextResponse.json({ error: 'Session request not found.' }, { status: 404 })
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'The request could not be updated.' }, { status: 500 })
  }
}
