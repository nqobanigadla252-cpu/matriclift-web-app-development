import { asc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getEducatorSubjectScope, isStaffUser } from '@/lib/admin'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { chatMessages, chatThreads } from '@/lib/db/schema'

type SessionUser = { id: string; name: string; email: string; role?: string | null }

// Learner can read/write their own thread; staff can read/write threads in
// their allocated subjects (admins see all).
async function canAccess(user: SessionUser, threadId: string) {
  const [thread] = await db.select().from(chatThreads).where(eq(chatThreads.id, threadId)).limit(1)
  if (!thread) return { error: NextResponse.json({ error: 'Chat not found.' }, { status: 404 }) }
  if (thread.learnerId === user.id) return { thread, role: 'learner' as const }
  if (isStaffUser(user)) {
    const scope = await getEducatorSubjectScope(user)
    if (!scope || scope.includes(thread.subject)) return { thread, role: 'educator' as const }
  }
  return { error: NextResponse.json({ error: 'You do not have access to this chat.' }, { status: 403 }) }
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to view this chat.' }, { status: 401 })

  const { id } = await params
  const access = await canAccess(session.user as SessionUser, id)
  if (access.error) return access.error

  try {
    const rows = await db.select().from(chatMessages)
      .where(eq(chatMessages.threadId, id))
      .orderBy(asc(chatMessages.createdAt))
      .limit(500)
    return NextResponse.json({ thread: access.thread, messages: rows })
  } catch {
    return NextResponse.json({ error: 'Messages could not be loaded.' }, { status: 500 })
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to reply.' }, { status: 401 })

  const { id } = await params
  const access = await canAccess(session.user as SessionUser, id)
  if (access.error) return access.error

  try {
    const body = await request.json() as Record<string, unknown>
    const text = typeof body.body === 'string' ? body.body.trim().slice(0, 2000) : ''
    if (!text) return NextResponse.json({ error: 'Write a message first.' }, { status: 400 })

    const now = new Date()
    const [created] = await db.insert(chatMessages).values({
      id: crypto.randomUUID(),
      threadId: id,
      senderId: session.user.id,
      senderName: session.user.name ?? '',
      senderRole: access.role,
      body: text,
      createdAt: now,
    }).returning()
    await db.update(chatThreads).set({ updatedAt: now }).where(eq(chatThreads.id, id))
    return NextResponse.json(created)
  } catch {
    return NextResponse.json({ error: 'Your message could not be sent.' }, { status: 500 })
  }
}
