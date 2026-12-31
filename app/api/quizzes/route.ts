import { desc, eq, inArray } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { parseSubjectList } from '@/lib/admin'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { quizzes, quizSubmissions, users } from '@/lib/db/schema'
import { parseQuestions } from '@/lib/quiz'

// Published tests in the learner's selected subjects, with their attempt stats.
export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to view tests.' }, { status: 401 })

  try {
    const [me] = await db.select({ subjects: users.subjects }).from(users).where(eq(users.id, session.user.id)).limit(1)
    const mySubjects = parseSubjectList(me?.subjects)
    if (!mySubjects.length) return NextResponse.json([])

    const quizRows = await db.select().from(quizzes)
      .where(inArray(quizzes.subject, mySubjects))
      .orderBy(desc(quizzes.createdAt))
      .limit(200)

    const published = quizRows.filter((q) => q.status === 'published')
    if (!published.length) return NextResponse.json([])

    const attempts = await db.select().from(quizSubmissions).where(eq(quizSubmissions.learnerId, session.user.id))
    const byQuiz = new Map<string, { attempts: number; bestScore: number; maxScore: number }>()
    for (const a of attempts) {
      const current = byQuiz.get(a.quizId)
      if (!current) byQuiz.set(a.quizId, { attempts: 1, bestScore: a.score, maxScore: a.maxScore })
      else byQuiz.set(a.quizId, { attempts: current.attempts + 1, bestScore: Math.max(current.bestScore, a.score), maxScore: Math.max(current.maxScore, a.maxScore) })
    }

    return NextResponse.json(published.map((q) => {
      const stats = byQuiz.get(q.id)
      return {
        id: q.id, title: q.title, subject: q.subject, term: q.term, description: q.description,
        educatorName: q.educatorName, questionCount: parseQuestions(q.questions).length,
        createdAt: q.createdAt, attempts: stats?.attempts ?? 0, bestScore: stats?.bestScore ?? null, maxScore: stats?.maxScore ?? null,
      }
    }))
  } catch {
    return NextResponse.json({ error: 'Tests could not be loaded.' }, { status: 500 })
  }
}
