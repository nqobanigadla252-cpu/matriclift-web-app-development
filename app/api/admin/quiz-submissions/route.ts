import { desc, inArray } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest, getEducatorSubjectScope } from '@/lib/admin'
import { db } from '@/lib/db'
import { quizzes, quizSubmissions } from '@/lib/db/schema'

// All learner submissions for tests in the staff member's subject scope,
// joined with quiz title/subject so the table can show context.
export async function GET(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  const scope = await getEducatorSubjectScope(admin)
  if (scope && !scope.length) return NextResponse.json([])

  try {
    const quizRows = await db.select({ id: quizzes.id, title: quizzes.title, subject: quizzes.subject, term: quizzes.term })
      .from(quizzes)
      .where(scope ? inArray(quizzes.subject, scope) : undefined)
    const quizById = new Map(quizRows.map((q) => [q.id, q]))
    if (!quizRows.length) return NextResponse.json([])

    const rows = await db.select().from(quizSubmissions)
      .where(inArray(quizSubmissions.quizId, [...quizById.keys()]))
      .orderBy(desc(quizSubmissions.createdAt))
      .limit(300)

    return NextResponse.json(rows.map((row) => ({ ...row, quiz: quizById.get(row.quizId) ?? null })))
  } catch {
    return NextResponse.json({ error: 'Submissions could not be loaded.' }, { status: 500 })
  }
}
