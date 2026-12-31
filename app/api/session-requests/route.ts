import { desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getConfiguredAdminId } from '@/lib/admin'
import { db } from '@/lib/db'
import { sessionRequests } from '@/lib/db/schema'

const subjects = new Set(['Mathematics', 'Accounting', 'Mathematical Literacy', 'Physical Sciences', 'Economics', 'Life Sciences', 'Geography', 'Business Studies'])
const textValue = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to view your requests.' }, { status: 401 })

  try {
    const rows = await db.select({ id: sessionRequests.id, subject: sessionRequests.subject, preferredTime: sessionRequests.preferredTime, notes: sessionRequests.notes, status: sessionRequests.status, meetingLink: sessionRequests.meetingLink, educatorReply: sessionRequests.educatorReply, createdAt: sessionRequests.createdAt, updatedAt: sessionRequests.updatedAt })
      .from(sessionRequests)
      .where(eq(sessionRequests.learnerId, session.user.id))
      .orderBy(desc(sessionRequests.createdAt))
    return NextResponse.json(rows)
  } catch {
    return NextResponse.json({ error: 'Your session requests could not be loaded.' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in before requesting a session.' }, { status: 401 })

  try {
    const body = await request.json() as Record<string, unknown>
    const subject = textValue(body.subject, 80)
    const topic = textValue(body.topic, 160)
    const date = textValue(body.date, 10)
    const time = textValue(body.time, 5)
    const mode = body.mode === 'In person' ? 'In person' : 'Online'
    const learnerPhone = textValue(body.phone, 40) || null
    const educatorName = textValue(body.educatorName, 120)
    const notes = textValue(body.notes, 1200)

    if (!subjects.has(subject) || !topic || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
      return NextResponse.json({ error: 'Choose a subject, topic, date, and time to continue.' }, { status: 400 })
    }

    const ownerId = await getConfiguredAdminId()
    if (!ownerId) return NextResponse.json({ error: 'Session requests are not available right now.' }, { status: 503 })

    const [created] = await db.insert(sessionRequests).values({
      id: crypto.randomUUID(),
      userId: ownerId,
      learnerId: session.user.id,
      learnerName: session.user.name,
      learnerEmail: session.user.email,
      learnerPhone,
      subject,
      preferredTime: `${date} at ${time} · ${mode}`,
      notes: [topic, educatorName ? `Preferred educator: ${educatorName}` : '', notes].filter(Boolean).join(' — '),
      status: 'new',
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning()

    return NextResponse.json(created, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Your request could not be sent. Please try again.' }, { status: 500 })
  }
}
