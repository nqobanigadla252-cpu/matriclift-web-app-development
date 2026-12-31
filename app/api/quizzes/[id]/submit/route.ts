import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { parseSubjectList } from '@/lib/admin'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { quizzes, quizSubmissions, users } from '@/lib/db/schema'
import { gradeQuiz, parseQuestions, type QuizAnswers } from '@/lib/quiz'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to submit your answers.' }, { status: 401 })

  const { id } = await params
  const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id)).limit(1)
  if (!quiz || quiz.status !== 'published') return NextResponse.json({ error: 'Test not found.' }, { status: 404 })

  const [me] = await db.select({ subjects: users.subjects }).from(users).where(eq(users.id, session.user.id)).limit(1)
  if (!parseSubjectList(me?.subjects).includes(quiz.subject)) {
    return NextResponse.json({ error: 'This test is not for one of your subjects.' }, { status: 403 })
  }

  try {
    const body = await request.json() as { answers?: QuizAnswers }
    const answers = body.answers && typeof body.answers === 'object' ? body.answers : {}
    const questions = parseQuestions(quiz.questions)
    const { score, maxScore, pendingMarks, results } = gradeQuiz(questions, answers)

    const [saved] = await db.insert(quizSubmissions).values({
      id: crypto.randomUUID(),
      quizId: quiz.id,
      learnerId: session.user.id,
      learnerName: session.user.name ?? '',
      learnerEmail: session.user.email ?? '',
      answers: JSON.stringify(answers),
      score,
      maxScore,
      pendingMarks,
      createdAt: new Date(),
    }).returning()

    return NextResponse.json({ submissionId: saved.id, score, maxScore, pendingMarks, results })
  } catch {
    return NextResponse.json({ error: 'Your answers could not be submitted. Try again.' }, { status: 500 })
  }
}
