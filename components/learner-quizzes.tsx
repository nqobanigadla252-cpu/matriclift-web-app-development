'use client'

import { ArrowDown, ArrowLeft, ArrowUp, CheckCircle2, ChevronRight, ClipboardList, LoaderCircle, X, XCircle } from 'lucide-react'
import { useState } from 'react'
import useSWR, { mutate } from 'swr'
import type { GradeResult, LearnerQuestion, QuizAnswer, QuizAnswers } from '@/lib/quiz'

type QuizSummary = {
  id: string
  title: string
  subject: string
  term: number
  description: string
  educatorName: string
  questionCount: number
  attempts: number
  bestScore: number | null
  maxScore: number | null
}

type QuizDetail = {
  id: string
  title: string
  subject: string
  term: number
  description: string
  educatorName: string
  questions: LearnerQuestion[]
}

type SubmitResult = { submissionId: string; score: number; maxScore: number; pendingMarks: number; results: GradeResult[] }

const fetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Could not load.')
  return response.json()
}

export function LearnerQuizzes() {
  const { data, error, isLoading } = useSWR<QuizSummary[]>('/api/quizzes', fetcher)
  const [taking, setTaking] = useState<QuizDetail | null>(null)
  const [loadingQuiz, setLoadingQuiz] = useState(false)
  const [answers, setAnswers] = useState<QuizAnswers>({})
  const [result, setResult] = useState<SubmitResult | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [takeError, setTakeError] = useState('')

  const quizzes = data ?? []

  const start = async (quizId: string) => {
    setLoadingQuiz(true)
    setTakeError('')
    setResult(null)
    setAnswers({})
    try {
      const response = await fetch(`/api/quizzes/${quizId}`)
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error ?? 'Could not open this test.')
      setTaking(payload)
    } catch (err) {
      setTakeError(err instanceof Error ? err.message : 'Could not open this test.')
    } finally {
      setLoadingQuiz(false)
    }
  }

  const setAnswer = (questionId: string, answer: QuizAnswer) => {
    setAnswers((current) => ({ ...current, [questionId]: answer }))
  }

  const moveItem = (question: LearnerQuestion & { kind: 'order' }, index: number, direction: -1 | 1) => {
    const items = [...((answers[question.id] as string[] | undefined) ?? question.items)]
    const swap = index + direction
    if (swap < 0 || swap >= items.length) return
    ;[items[index], items[swap]] = [items[swap], items[index]]
    setAnswer(question.id, items)
  }

  const submit = async () => {
    if (!taking) return
    setSubmitting(true)
    setTakeError('')
    try {
      const response = await fetch(`/api/quizzes/${taking.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error ?? 'Could not submit.')
      setResult(payload)
      await mutate('/api/quizzes')
    } catch (err) {
      setTakeError(err instanceof Error ? err.message : 'Could not submit. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const close = () => { setTaking(null); setResult(null); setAnswers({}); setTakeError('') }

  if (taking) {
    return <QuizRunner quiz={taking} answers={answers} setAnswer={setAnswer} moveItem={moveItem} submit={submit} submitting={submitting} result={result} error={takeError} onClose={close} />
  }

  return (
    <>
      <div className="section-heading page-heading">
        <div><span className="eyebrow">PROVE WHAT YOU KNOW</span><h1 className="page-title">Tests &amp; quizzes</h1><p>Write tests your educators set for your subjects. Objective questions are marked instantly.</p></div>
        <span className="count-chip">{quizzes.length} test{quizzes.length === 1 ? '' : 's'}</span>
      </div>

      {takeError && !taking && <p role="alert" className="quiz-banner quiz-banner-error">{takeError}</p>}
      {loadingQuiz && <p className="quiz-banner"><LoaderCircle className="spin" size={17} /> Opening your test…</p>}

      {error ? <div className="empty-state"><div><ClipboardList size={25} /></div><h3>Tests could not load</h3><p>Check your connection and refresh.</p></div>
      : isLoading ? <div className="file-list">{[1, 2].map((i) => <div key={i} className="file-row quiz-skeleton" />)}</div>
      : quizzes.length === 0 ? <div className="empty-state"><div><ClipboardList size={25} /></div><h3>No tests yet</h3><p>When an educator sets a test for your subjects, it will appear here.</p></div>
      : (
        <div className="file-list">
          {quizzes.map((quiz) => (
            <article className="file-row quiz-row" key={quiz.id}>
              <div className="file-type-icon"><ClipboardList size={20} /></div>
              <div className="file-details">
                <strong>{quiz.title}</strong>
                <div><span>{quiz.subject} · Term {quiz.term} · {quiz.questionCount} questions{quiz.educatorName ? ` · ${quiz.educatorName}` : ''}</span></div>
                {quiz.attempts > 0 && <div><span className="quiz-best">Best score: {quiz.bestScore}/{quiz.maxScore} · {quiz.attempts} attempt{quiz.attempts === 1 ? '' : 's'}</span></div>}
              </div>
              <button className="primary-button quiz-start" onClick={() => void start(quiz.id)}>{quiz.attempts > 0 ? 'Retry' : 'Start'} <ChevronRight size={16} /></button>
            </article>
          ))}
        </div>
      )}
    </>
  )
}

function QuizRunner({ quiz, answers, setAnswer, moveItem, submit, submitting, result, error, onClose }: {
  quiz: QuizDetail
  answers: QuizAnswers
  setAnswer: (id: string, answer: QuizAnswer) => void
  moveItem: (q: LearnerQuestion & { kind: 'order' }, index: number, direction: -1 | 1) => void
  submit: () => Promise<void>
  submitting: boolean
  result: SubmitResult | null
  error: string
  onClose: () => void
}) {
  const resultById = new Map(result?.results.map((r) => [r.id, r]) ?? [])
  const pct = result && result.maxScore ? Math.round((result.score / result.maxScore) * 100) : 0

  return (
    <div className="bot-backdrop" onClick={onClose}>
      <div className="bot-panel quiz-panel" role="dialog" aria-modal="true" aria-label={quiz.title} onClick={(event) => event.stopPropagation()}>
        <header className="bot-head">
          <div>
            <strong>{quiz.title}</strong>
            <small>{quiz.subject} · Term {quiz.term} · {quiz.questions.length} questions{result ? ' · submitted' : ''}</small>
          </div>
          <button onClick={onClose} aria-label="Close test"><X size={17} /></button>
        </header>

        <div className="bot-messages quiz-body">
          {result && (
            <div className={`quiz-banner ${pct >= 50 ? 'quiz-banner-pass' : 'quiz-banner-warn'}`}>
              {pct >= 50 ? <CheckCircle2 size={19} /> : <XCircle size={19} />}
              <span>You scored <strong>{result.score}/{result.maxScore} ({pct}%)</strong>
                {result.pendingMarks > 0 ? ` — ${result.pendingMarks} marks still to be marked by your educator.` : ''}</span>
            </div>
          )}
          {quiz.description && !result && <p className="quiz-instructions">{quiz.description}</p>}
          {quiz.questions.map((q, index) => {
            const feedback = resultById.get(q.id)
            return (
              <fieldset key={q.id} className={`take-question ${feedback ? (feedback.verdict === 'correct' ? 'take-correct' : feedback.verdict === 'wrong' ? 'take-wrong' : 'take-pending') : ''}`}>
                <legend><strong>Q{index + 1}.</strong> {q.prompt}{q.kind === 'long' && 'marks' in q ? <span className="quiz-marks">[{q.marks} marks]</span> : null}</legend>

                {q.kind === 'mcq' && (
                  <div className="quiz-options">
                    {q.options.map((option, oi) => (
                      <label key={oi} className={`quiz-option ${answers[q.id] === oi ? 'quiz-option-picked' : ''}`}>
                        <input type="radio" name={q.id} checked={answers[q.id] === oi} disabled={Boolean(result)} onChange={() => setAnswer(q.id, oi)} />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                )}

                {q.kind === 'long' && (
                  <textarea className="quiz-textarea" rows={4} disabled={Boolean(result)} placeholder="Write your full answer here…"
                    value={typeof answers[q.id] === 'string' ? (answers[q.id] as string) : ''}
                    onChange={(e) => setAnswer(q.id, e.target.value)} />
                )}

                {q.kind === 'order' && (
                  <ol className="quiz-order-list">
                    {(((answers[q.id] as string[] | undefined) ?? q.items) as string[]).map((item, i) => (
                      <li key={item} className="quiz-order-item">
                        <span className="quiz-order-num">{i + 1}</span>
                        <span className="quiz-order-text">{item}</span>
                        <span className="quiz-order-btns">
                          <button type="button" disabled={Boolean(result) || i === 0} onClick={() => moveItem(q, i, -1)} aria-label={`Move "${item}" up`}><ArrowUp size={16} /></button>
                          <button type="button" disabled={Boolean(result) || i === (q.items.length - 1)} onClick={() => moveItem(q, i, 1)} aria-label={`Move "${item}" down`}><ArrowDown size={16} /></button>
                        </span>
                      </li>
                    ))}
                  </ol>
                )}

                {q.kind === 'match' && (
                  <div className="quiz-match">
                    {q.lefts.map((left) => {
                      const current = answers[q.id]
                      const picked = typeof current === 'object' && current !== null && !Array.isArray(current) ? (current as Record<string, string>)[left] ?? '' : ''
                      return (
                        <div key={left} className="quiz-match-row">
                          <span className="quiz-match-left">{left}</span>
                          <select value={picked} disabled={Boolean(result)} aria-label={`Match for ${left}`}
                            onChange={(e) => {
                              const map = typeof current === 'object' && current !== null && !Array.isArray(current) ? { ...(current as Record<string, string>) } : {}
                              map[left] = e.target.value
                              setAnswer(q.id, map)
                            }}>
                            <option value="">Choose…</option>
                            {q.rights.map((right) => <option key={right} value={right}>{right}</option>)}
                          </select>
                        </div>
                      )
                    })}
                  </div>
                )}

                {feedback && (
                  <div className={`quiz-feedback ${feedback.verdict === 'correct' ? 'quiz-fb-ok' : feedback.verdict === 'wrong' ? 'quiz-fb-no' : 'quiz-fb-pending'}`}>
                    {feedback.verdict === 'correct' ? <CheckCircle2 size={16} /> : feedback.verdict === 'wrong' ? <XCircle size={16} /> : <LoaderCircle size={16} />}
                    <div>
                      <strong>{feedback.verdict === 'correct' ? 'Correct!' : feedback.verdict === 'wrong' ? 'Not quite' : 'To be marked'}</strong>
                      {feedback.verdict !== 'correct' && feedback.correctAnswer && <p>{q.kind === 'long' ? 'Model answer: ' : 'Correct answer: '}{feedback.correctAnswer}</p>}
                      {feedback.explanation && <p>{feedback.explanation}</p>}
                    </div>
                  </div>
                )}
              </fieldset>
            )
          })}
        </div>

        {error && takingError(error)}
        <footer className="quiz-footer">
          {result
            ? <button className="primary-button" onClick={onClose}><ArrowLeft size={16} /> Back to tests</button>
            : <button className="primary-button" onClick={() => void submit()} disabled={submitting}>{submitting ? 'Marking…' : 'Submit answers'} <CheckCircle2 size={16} /></button>}
        </footer>
      </div>
    </div>
  )
}

function takingError(error: string) {
  return <p role="alert" className="quiz-banner quiz-banner-error">{error}</p>
}
