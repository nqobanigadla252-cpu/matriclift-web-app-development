import { desc, inArray } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest, getEducatorSubjectScope } from '@/lib/admin'
import { db } from '@/lib/db'
import { quizzes } from '@/lib/db/schema'
import { validateQuestions } from '@/lib/quiz'

const allSubjects = new Set(['Mathematics', 'Accounting', 'Mathematical Literacy', 'Physical Sciences', 'Economics', 'Life Sciences', 'Geography', 'Business Studies'])
const textValue = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

export async function GET(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  const scope = await getEducatorSubjectScope(admin)
  if (scope && !scope.length) return NextResponse.json([])

  try {
    const rows = await db.select().from(quizzes)
      .where(scope ? inArray(quizzes.subject, scope) : undefined)
      .orderBy(desc(quizzes.createdAt))
      .limit(200)
    return NextResponse.json(rows)
  } catch {
    return NextResponse.json({ error: 'Quizzes could not be loaded.' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  const scope = await getEducatorSubjectScope(admin)

  try {
    const body = await request.json() as Record<string, unknown>
    const title = textValue(body.title, 160)
    const subject = textValue(body.subject, 80)
    const term = typeof body.term === 'number' ? body.term : Number(body.term)
    const description = textValue(body.description, 1200)
    const status = body.status === 'draft' ? 'draft' : 'published'
    const questions = validateQuestions(body.questions)

    if (!title || !allSubjects.has(subject) || !Number.isInteger(term) || term < 1 || term > 4) {
      return NextResponse.json({ error: 'A title, subject and term are required.' }, { status: 400 })
    }
    if (scope && !scope.includes(subject)) {
      return NextResponse.json({ error: 'You can only create tests for your allocated subjects.' }, { status: 403 })
    }
    if (!questions) {
      return NextResponse.json({ error: 'Add at least one valid question.' }, { status: 400 })
    }

    const [created] = await db.insert(quizzes).values({
      id: crypto.randomUUID(),
      userId: admin.id,
      title,
      subject,
      term,
      description,
      questions: JSON.stringify(questions),
      status,
      educatorName: admin.name ?? '',
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning()
    return NextResponse.json(created)
  } catch (error) {
    return NextResponse.json({ error: `The test could not be saved. ${error instanceof Error ? error.message : ''}` }, { status: 500 })
  }
}
