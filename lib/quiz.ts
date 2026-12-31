// Shared quiz question model + grading. Questions live in the `quizzes.questions`
// column as JSON; answers are submitted as JSON and graded server-side so
// correct answers are never sent to the learner before marking.

export type McqQuestion = {
  id: string
  kind: 'mcq'
  prompt: string
  options: string[]
  answerIndex: number
  explanation: string
}

export type LongQuestion = {
  id: string
  kind: 'long'
  prompt: string
  modelAnswer: string
  marks: number
}

// items are stored in the CORRECT order; learners get a shuffled copy and must
// arrange them back (drag / move-up-down).
export type OrderQuestion = {
  id: string
  kind: 'order'
  prompt: string
  items: string[]
  explanation: string
}

// left/right pairs; learners see lefts with a shuffled list of rights to pick.
export type MatchQuestion = {
  id: string
  kind: 'match'
  prompt: string
  pairs: { left: string; right: string }[]
  explanation: string
}

export type QuizQuestion = McqQuestion | LongQuestion | OrderQuestion | MatchQuestion

export type QuizAnswer = number | string | string[] | Record<string, string>
export type QuizAnswers = Record<string, QuizAnswer>

export type LearnerQuestion = Omit<McqQuestion, 'answerIndex' | 'explanation'> | Omit<LongQuestion, 'modelAnswer'> | Omit<OrderQuestion, 'explanation'> | Omit<MatchQuestion, 'pairs' | 'explanation'> & { lefts: string[]; rights: string[] }

export const QUESTION_KINDS = [
  { kind: 'mcq', label: 'Multiple choice' },
  { kind: 'long', label: 'Long question' },
  { kind: 'order', label: 'Ordering' },
  { kind: 'match', label: 'Matching' },
] as const

// Server-side shape check for teacher-authored questions. Returns the cleaned
// list, or null if anything is invalid.
export function validateQuestions(input: unknown): QuizQuestion[] | null {
  if (!Array.isArray(input) || !input.length || input.length > 50) return null
  const text = (v: unknown, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  const out: QuizQuestion[] = []
  for (const raw of input) {
    if (!raw || typeof raw !== 'object') return null
    const q = raw as Record<string, unknown>
    const prompt = text(q.prompt)
    if (!prompt) return null
    const id = text(q.id, 60) || crypto.randomUUID()
    if (q.kind === 'mcq') {
      const options = Array.isArray(q.options) ? q.options.map((o) => text(o, 300)).filter(Boolean) : []
      const answerIndex = typeof q.answerIndex === 'number' ? q.answerIndex : -1
      if (options.length < 2 || options.length > 6 || answerIndex < 0 || answerIndex >= options.length) return null
      out.push({ id, kind: 'mcq', prompt, options, answerIndex, explanation: text(q.explanation, 1000) })
    } else if (q.kind === 'long') {
      const marks = typeof q.marks === 'number' && q.marks >= 1 && q.marks <= 50 ? Math.round(q.marks) : 5
      out.push({ id, kind: 'long', prompt, modelAnswer: text(q.modelAnswer, 2000), marks })
    } else if (q.kind === 'order') {
      const items = Array.isArray(q.items) ? q.items.map((i) => text(i, 300)).filter(Boolean) : []
      if (items.length < 2 || items.length > 10) return null
      out.push({ id, kind: 'order', prompt, items, explanation: text(q.explanation, 1000) })
    } else if (q.kind === 'match') {
      const pairs = Array.isArray(q.pairs)
        ? q.pairs.map((p) => ({ left: text((p as Record<string, unknown>)?.left, 300), right: text((p as Record<string, unknown>)?.right, 300) })).filter((p) => p.left && p.right)
        : []
      if (pairs.length < 2 || pairs.length > 10) return null
      out.push({ id, kind: 'match', prompt, pairs, explanation: text(q.explanation, 1000) })
    } else return null
  }
  return out
}

export function parseQuestions(json: string | null | undefined): QuizQuestion[] {
  if (!json) return []
  try {
    const parsed = JSON.parse(json) as unknown
    return Array.isArray(parsed) ? (parsed as QuizQuestion[]) : []
  } catch {
    return []
  }
}

export function shuffled<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// Strip everything a learner could cheat with. Order items + match rights are
// shuffled server-side so the correct order never reaches the browser.
export function stripForLearner(questions: QuizQuestion[]): LearnerQuestion[] {
  return questions.map((q) => {
    if (q.kind === 'mcq') {
      const { answerIndex, explanation, ...rest } = q
      return rest
    }
    if (q.kind === 'long') {
      const { modelAnswer, ...rest } = q
      return rest
    }
    if (q.kind === 'order') {
      const { explanation, ...rest } = q
      return { ...rest, items: shuffled(q.items) }
    }
    const { pairs, explanation, ...rest } = q
    return { ...rest, lefts: pairs.map((p) => p.left), rights: shuffled(pairs.map((p) => p.right)) }
  })
}

export type GradeResult = {
  id: string
  kind: QuizQuestion['kind']
  verdict: 'correct' | 'wrong' | 'pending'
  correctAnswer: string
  explanation: string
}

export function gradeQuiz(questions: QuizQuestion[], answers: QuizAnswers) {
  let score = 0
  let maxScore = 0
  let pendingMarks = 0
  const results: GradeResult[] = []

  for (const q of questions) {
    const given = answers[q.id]
    if (q.kind === 'mcq') {
      maxScore += 1
      const ok = typeof given === 'number' && given === q.answerIndex
      if (ok) score += 1
      results.push({ id: q.id, kind: q.kind, verdict: ok ? 'correct' : 'wrong', correctAnswer: q.options[q.answerIndex] ?? '', explanation: q.explanation })
    } else if (q.kind === 'long') {
      const marks = Math.max(1, Math.round(q.marks) || 1)
      maxScore += marks
      pendingMarks += marks
      results.push({ id: q.id, kind: q.kind, verdict: 'pending', correctAnswer: q.modelAnswer, explanation: 'Your teacher will mark this question. Compare your answer with the model answer.' })
    } else if (q.kind === 'order') {
      maxScore += 1
      const ok = Array.isArray(given) && given.length === q.items.length && given.every((item, i) => item === q.items[i])
      if (ok) score += 1
      results.push({ id: q.id, kind: q.kind, verdict: ok ? 'correct' : 'wrong', correctAnswer: q.items.join(' → '), explanation: q.explanation })
    } else {
      maxScore += 1
      const map = typeof given === 'object' && given !== null && !Array.isArray(given) ? (given as Record<string, string>) : {}
      const ok = q.pairs.every((p) => map[p.left] === p.right)
      if (ok) score += 1
      results.push({ id: q.id, kind: q.kind, verdict: ok ? 'correct' : 'wrong', correctAnswer: q.pairs.map((p) => `${p.left} = ${p.right}`).join(' · '), explanation: q.explanation })
    }
  }

  return { score, maxScore, pendingMarks, results }
}
