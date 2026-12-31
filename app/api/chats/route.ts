import { desc, eq, inArray } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { parseSubjectList } from '@/lib/admin'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { chatMessages, chatThreads, users } from '@/lib/db/schema'

// Learner's chat threads, newest activity first, each with its last message.
export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to view chats.' }, { status: 401 })

  try {
    const threads = await db.select().from(chatThreads)
      .where(eq(chatThreads.learnerId, session.user.id))
      .orderBy(desc(chatThreads.updatedAt))
      .limit(100)

    if (!threads.length) return NextResponse.json([])

    const messages = await db.select().from(chatMessages)
      .where(inArray(chatMessages.threadId, threads.map((t) => t.id)))
      .orderBy(desc(chatMessages.createdAt))
    const lastByThread = new Map<string, typeof messages[number]>()
    for (const message of messages) {
      if (!lastByThread.has(message.threadId)) lastByThread.set(message.threadId, message)
    }

    return NextResponse.json(threads.map((t) => ({ ...t, lastMessage: lastByThread.get(t.id) ?? null })))
  } catch {
    return NextResponse.json({ error: 'Chats could not be loaded.' }, { status: 500 })
  }
}

// Start a new question thread: subject + first message.
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to ask a question.' }, { status: 401 })

  try {
    const body = await request.json() as Record<string, unknown>
    const subject = typeof body.subject === 'string' ? body.subject.trim() : ''
    const message = typeof body.body === 'string' ? body.body.trim().slice(0, 2000) : ''
    if (!subject || !message) {
      return NextResponse.json({ error: 'Choose a subject and write your question.' }, { status: 400 })
    }

    const [me] = await db.select({ subjects: users.subjects }).from(users).where(eq(users.id, session.user.id)).limit(1)
    if (!parseSubjectList(me?.subjects).includes(subject)) {
      return NextResponse.json({ error: 'You can only ask about your subjects.' }, { status: 403 })
    }

    const now = new Date()
    const threadId = crypto.randomUUID()
    await db.insert(chatThreads).values({
      id: threadId,
      learnerId: session.user.id,
      learnerName: session.user.name ?? '',
      learnerEmail: session.user.email ?? '',
      subject,
      createdAt: now,
      updatedAt: now,
    })
    const [first] = await db.insert(chatMessages).values({
      id: crypto.randomUUID(),
      threadId,
      senderId: session.user.id,
      senderName: session.user.name ?? '',
      senderRole: 'learner',
      body: message,
      createdAt: now,
    }).returning()

    return NextResponse.json({ id: threadId, message: first })
  } catch {
    return NextResponse.json({ error: 'Your question could not be sent.' }, { status: 500 })
  }
}
