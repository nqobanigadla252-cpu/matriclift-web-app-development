import { desc, inArray } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest, getEducatorSubjectScope } from '@/lib/admin'
import { db } from '@/lib/db'
import { chatMessages, chatThreads } from '@/lib/db/schema'

// Learner question threads in the staff member's allocated subjects.
export async function GET(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  const scope = await getEducatorSubjectScope(admin)
  if (scope && !scope.length) return NextResponse.json([])

  try {
    const threads = await db.select().from(chatThreads)
      .where(scope ? inArray(chatThreads.subject, scope) : undefined)
      .orderBy(desc(chatThreads.updatedAt))
      .limit(200)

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
