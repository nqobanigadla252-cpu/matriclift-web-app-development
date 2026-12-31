import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest, getEducatorSubjectScope } from '@/lib/admin'
import { db } from '@/lib/db'
import { quizzes } from '@/lib/db/schema'
import { validateQuestions } from '@/lib/quiz'

const allSubjects = new Set(['Mathematics', 'Accounting', 'Mathematical Literacy', 'Physical Sciences', 'Economics', 'Life Sciences', 'Geography', 'Business Studies'])
const textValue = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

async function loadScopedQuiz(id: string, admin: { id: string; name: string; role?: string | null; email: string }) {
  const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id)).limit(1)
  if (!quiz) return { error: NextResponse.json({ error: 'Test not found.' }, { status: 404 }) }
  const scope = await getEducatorSubjectScope(admin)
  if (scope && !scope.includes(quiz.subject)) {
    return { error: NextResponse.json({ error: 'This test is outside your allocated subjects.' }, { status: 403 }) }
  }
  return { quiz, scope }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  const { id } = await params
  const loaded = await loadScopedQuiz(id, admin)
  if (loaded.error) return loaded.error
  const { quiz, scope } = loaded

  try {
    const body = await request.json() as Record<string, unknown>
    const updates: Partial<typeof quizzes.$inferInsert> = { updatedAt: new Date() }

    if (body.title !== undefined) {
      const title = textValue(body.title, 160)
      if (!title) return NextResponse.json({ error: 'A title is required.' }, { status: 400 })
      updates.title = title
    }
    if (body.subject !== undefined) {
      const subject = textValue(body.subject, 80)
      if (!allSubjects.has(subject)) return NextResponse.json({ error: 'Choose a valid subject.' }, { status: 400 })
      if (scope && !scope.includes(subject)) return NextResponse.json({ error: 'You can only use your allocated subjects.' }, { status: 403 })
      updates.subject = subject
    }
    if (body.term !== undefined) {
      const term = Number(body.term)
      if (!Number.isInteger(term) || term < 1 || term > 4) return NextResponse.json({ error: 'Choose a valid term.' }, { status: 400 })
      updates.term = term
    }
    if (body.description !== undefined) updates.description = textValue(body.description, 1200)
    if (body.status !== undefined) {
      if (body.status !== 'published' && body.status !== 'draft') return NextResponse.json({ error: 'Invalid status.' }, { status: 400 })
      updates.status = body.status
    }
    if (body.questions !== undefined) {
      const questions = validateQuestions(body.questions)
      if (!questions) return NextResponse.json({ error: 'Add at least one valid question.' }, { status: 400 })
      updates.questions = JSON.stringify(questions)
    }

    const [updated] = await db.update(quizzes).set(updates).where(eq(quizzes.id, quiz.id)).returning()
    return NextResponse.json(updated)
  } catch {
    return NextResponse.json({ error: 'The test could not be updated.' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  const { id } = await params
  const loaded = await loadScopedQuiz(id, admin)
  if (loaded.error) return loaded.error

  try {
    await db.delete(quizzes).where(eq(quizzes.id, id))
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'The test could not be deleted.' }, { status: 500 })
  }
}
