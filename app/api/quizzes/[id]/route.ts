import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { parseSubjectList } from '@/lib/admin'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { quizzes, users } from '@/lib/db/schema'
import { parseQuestions, stripForLearner } from '@/lib/quiz'

// Full quiz for the learner to take — questions are stripped of answers and
// order/match lists are shuffled server-side.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to take this test.' }, { status: 401 })

  const { id } = await params
  const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id)).limit(1)
  if (!quiz || quiz.status !== 'published') return NextResponse.json({ error: 'Test not found.' }, { status: 404 })

  const [me] = await db.select({ subjects: users.subjects }).from(users).where(eq(users.id, session.user.id)).limit(1)
  if (!parseSubjectList(me?.subjects).includes(quiz.subject)) {
    return NextResponse.json({ error: 'This test is not for one of your subjects.' }, { status: 403 })
  }

  return NextResponse.json({
    id: quiz.id, title: quiz.title, subject: quiz.subject, term: quiz.term,
    description: quiz.description, educatorName: quiz.educatorName,
    questions: stripForLearner(parseQuestions(quiz.questions)),
  })
}
