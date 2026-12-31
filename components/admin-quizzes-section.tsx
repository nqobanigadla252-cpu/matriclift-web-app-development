'use client'

import { CheckCircle2, ChevronDown, ChevronUp, ClipboardList, Eye, ListChecks, MoveDown, MoveUp, Pencil, Plus, Send, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import useSWR, { mutate } from 'swr'
import { allSubjects } from '@/components/admin-users-section'
import { parseQuestions, QUESTION_KINDS, type QuizQuestion } from '@/lib/quiz'

type QuizRow = {
  id: string
  title: string
  subject: string
  term: number
  description: string
  questions: string
  status: string
  educatorName: string
  createdAt: string
}

type SubmissionRow = {
  id: string
  quizId: string
  learnerName: string
  learnerEmail: string
  answers: string
  score: number
  maxScore: number
  pendingMarks: number
  createdAt: string
  quiz: { id: string; title: string; subject: string; term: number } | null
}

const fetcher = async (url: string) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('This section could not be loaded.')
  return response.json()
}

const controlClass = 'min-h-11 w-full rounded-xl border border-[#cbdced] bg-[#e8f1fa] px-4 py-3 text-lg text-[#0f2748] outline-none transition focus:border-[#1e4fa3] focus:ring-2 focus:ring-[#1e4fa3]/20'
const primaryButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1e4fa3] px-5 py-3 text-lg font-bold text-[#f4f9fd] shadow-sm transition hover:bg-[#173f87] disabled:cursor-not-allowed disabled:opacity-60'
const secondaryButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#cbdced] bg-[#f4f9fd] px-4 py-3 text-lg font-semibold text-[#1e4fa3] transition hover:bg-[#dff0f7] disabled:opacity-50'
const dangerButton = 'flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#e3b9bf] bg-[#fff0f2] text-[#933b4b] transition hover:bg-[#ffe3e7]'

const blankForm = (defaultSubject: string) => ({
  id: null as string | null,
  title: '',
  subject: defaultSubject,
  term: 1,
  description: '',
  status: 'published' as 'published' | 'draft',
  questions: [] as QuizQuestion[],
})

function newQuestion(kind: QuizQuestion['kind']): QuizQuestion {
  const id = crypto.randomUUID()
  if (kind === 'mcq') return { id, kind, prompt: '', options: ['', '', '', ''], answerIndex: 0, explanation: '' }
  if (kind === 'long') return { id, kind, prompt: '', modelAnswer: '', marks: 5 }
  if (kind === 'order') return { id, kind, prompt: '', items: ['', ''], explanation: '' }
  return { id, kind, prompt: '', pairs: [{ left: '', right: '' }, { left: '', right: '' }], explanation: '' }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-ZA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export function AdminQuizzesSection({ subjectScope, onChange }: { subjectScope: string[] | null; onChange: (message: string) => void }) {
  const subjectOptions = subjectScope ?? allSubjects
  const { data: quizData, error: quizError, isLoading } = useSWR<QuizRow[]>('/api/admin/quizzes', fetcher)
  const { data: submissionData } = useSWR<SubmissionRow[]>('/api/admin/quiz-submissions', fetcher)

  const [view, setView] = useState<'tests' | 'submissions'>('tests')
  const [builderOpen, setBuilderOpen] = useState(false)
  const [form, setForm] = useState(() => blankForm(subjectOptions[0] ?? allSubjects[0]))
  const [formError, setFormError] = useState('')
  const [pending, setPending] = useState(false)
  const [submissionQuizFilter, setSubmissionQuizFilter] = useState('all')
  const [openSubmission, setOpenSubmission] = useState<string | null>(null)

  const quizList = quizData ?? []
  const submissions = submissionData ?? []
  const submissionCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const s of submissions) counts.set(s.quizId, (counts.get(s.quizId) ?? 0) + 1)
    return counts
  }, [submissions])
  const filteredSubmissions = submissionQuizFilter === 'all' ? submissions : submissions.filter((s) => s.quizId === submissionQuizFilter)

  const openNew = () => {
    setForm(blankForm(subjectOptions[0] ?? allSubjects[0]))
    setFormError('')
    setBuilderOpen(true)
  }

  const openEdit = (quiz: QuizRow) => {
    setForm({ id: quiz.id, title: quiz.title, subject: quiz.subject, term: quiz.term, description: quiz.description, status: quiz.status === 'draft' ? 'draft' : 'published', questions: parseQuestions(quiz.questions) })
    setFormError('')
    setBuilderOpen(true)
  }

  const updateQuestion = (id: string, patch: Partial<QuizQuestion>) => {
    setForm((current) => ({ ...current, questions: current.questions.map((q) => (q.id === id ? ({ ...q, ...patch } as QuizQuestion) : q)) }))
  }

  const moveQuestion = (index: number, direction: -1 | 1) => {
    setForm((current) => {
      const next = [...current.questions]
      const swap = index + direction
      if (swap < 0 || swap >= next.length) return current
      ;[next[index], next[swap]] = [next[swap], next[index]]
      return { ...current, questions: next }
    })
  }

  const save = async () => {
    setPending(true)
    setFormError('')
    try {
      const url = form.id ? `/api/admin/quizzes/${form.id}` : '/api/admin/quizzes'
      const response = await fetch(url, {
        method: form.id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: form.title, subject: form.subject, term: form.term, description: form.description, status: form.status, questions: form.questions }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) {
        setFormError(payload.error ?? 'The test could not be saved.')
        return
      }
      setBuilderOpen(false)
      await mutate('/api/admin/quizzes')
      onChange(form.id ? 'Test updated.' : 'Test created — learners in this subject can now write it.')
    } finally {
      setPending(false)
    }
  }

  const toggleStatus = async (quiz: QuizRow) => {
    await fetch(`/api/admin/quizzes/${quiz.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: quiz.status === 'published' ? 'draft' : 'published' }),
    })
    await mutate('/api/admin/quizzes')
    onChange(quiz.status === 'published' ? 'Test unpublished — learners can no longer write it.' : 'Test published.')
  }

  const remove = async (quiz: QuizRow) => {
    if (!window.confirm(`Delete "${quiz.title}"? Learner results are kept.`)) return
    await fetch(`/api/admin/quizzes/${quiz.id}`, { method: 'DELETE' })
    await mutate('/api/admin/quizzes')
    onChange('Test deleted.')
  }

  return (
    <section className="space-y-6" aria-labelledby="quizzes-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-bold uppercase tracking-[0.15em] text-[#14a3a3]">Assessments</p>
          <h2 id="quizzes-heading" className="mt-1 text-3xl font-extrabold">Tests &amp; quizzes</h2>
          <p className="mt-2 text-lg text-[#536a84]">Set a test for your subject, learners write it in the app and get instant feedback — you see who wrote and how they did.</p>
        </div>
        <button className={primaryButton} onClick={openNew}><Plus size={19} /> New test</button>
      </div>

      <div className="flex gap-2" role="tablist" aria-label="Test views">
        {([['tests', 'Tests'], ['submissions', 'Submissions']] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={view === id} onClick={() => setView(id)} className={`min-h-12 rounded-xl px-5 text-lg font-bold transition ${view === id ? 'bg-[#1e4fa3] text-[#f4f9fd]' : 'border border-[#cbdced] bg-[#f4f9fd] text-[#1e4fa3] hover:bg-[#dff0f7]'}`}>{label}{id === 'submissions' && submissions.length ? ` (${submissions.length})` : ''}</button>
        ))}
      </div>

      {builderOpen && (
        <section className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-5 shadow-sm sm:p-6" aria-labelledby="builder-heading">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div><h3 id="builder-heading" className="text-xl font-extrabold">{form.id ? 'Edit test' : 'New test'}</h3><p className="mt-1 text-lg text-[#60758e]">Add questions — multiple choice, long questions, ordering and matching. Objective questions are marked instantly.</p></div>
            <button className={secondaryButton} onClick={() => setBuilderOpen(false)}><X size={16} /> Close</button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block font-semibold sm:col-span-2">Title<input className={`${controlClass} mt-2`} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Term 1 functions test" /></label>
            <label className="block font-semibold">Subject<select className={`${controlClass} mt-2`} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>{subjectOptions.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label className="block font-semibold">Term<select className={`${controlClass} mt-2`} value={form.term} onChange={(e) => setForm({ ...form, term: Number(e.target.value) })}>{[1, 2, 3, 4].map((t) => <option key={t} value={t}>Term {t}</option>)}</select></label>
            <label className="block font-semibold sm:col-span-2">Instructions for learners<textarea className={`${controlClass} mt-2 min-h-20 resize-y`} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Answer all questions. Calculators allowed." /></label>
          </div>

          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h4 className="font-extrabold">Questions ({form.questions.length})</h4>
              <div className="flex flex-wrap gap-2">
                {QUESTION_KINDS.map(({ kind, label }) => (
                  <button key={kind} className={secondaryButton} onClick={() => setForm((current) => ({ ...current, questions: [...current.questions, newQuestion(kind)] }))}><Plus size={15} /> {label}</button>
                ))}
              </div>
            </div>

            {form.questions.length === 0 && <p className="rounded-xl bg-[#e8f1fa] px-4 py-5 text-lg text-[#536a84]">No questions yet — add one using the buttons above.</p>}

            {form.questions.map((q, index) => (
              <article key={q.id} className="rounded-xl border border-[#d4e1ed] bg-[#e8f1fa] p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#dff0f7] px-3 py-1 text-base font-bold text-[#1e4fa3]">Q{index + 1} · {QUESTION_KINDS.find((k) => k.kind === q.kind)?.label}</span>
                  <div className="flex items-center gap-1">
                    <button className="flex size-11 items-center justify-center rounded-lg text-[#1e4fa3] hover:bg-[#dff0f7] disabled:opacity-30" onClick={() => moveQuestion(index, -1)} disabled={index === 0} aria-label="Move question up"><MoveUp size={18} /></button>
                    <button className="flex size-11 items-center justify-center rounded-lg text-[#1e4fa3] hover:bg-[#dff0f7] disabled:opacity-30" onClick={() => moveQuestion(index, 1)} disabled={index === form.questions.length - 1} aria-label="Move question down"><MoveDown size={18} /></button>
                    <button className="flex size-11 items-center justify-center rounded-lg text-[#933b4b] hover:bg-[#fff0f2]" onClick={() => setForm((current) => ({ ...current, questions: current.questions.filter((item) => item.id !== q.id) }))} aria-label="Remove question"><Trash2 size={18} /></button>
                  </div>
                </div>

                <label className="block font-semibold">Question<textarea className={`${controlClass} mt-2 min-h-16 resize-y`} value={q.prompt} onChange={(e) => updateQuestion(q.id, { prompt: e.target.value })} placeholder="Type the question exactly as learners will see it" /></label>

                {q.kind === 'mcq' && (
                  <div className="mt-3 space-y-2">
                    {q.options.map((option, oi) => (
                      <div key={oi} className="flex items-center gap-2">
                        <input type="radio" name={`correct-${q.id}`} checked={q.answerIndex === oi} onChange={() => updateQuestion(q.id, { answerIndex: oi })} className="size-5 accent-[#1e4fa3]" aria-label={`Option ${oi + 1} is correct`} />
                        <input className={controlClass} value={option} onChange={(e) => updateQuestion(q.id, { options: q.options.map((o, i) => (i === oi ? e.target.value : o)) })} placeholder={`Option ${oi + 1}`} />
                        {q.options.length > 2 && <button className="flex size-11 shrink-0 items-center justify-center rounded-lg text-[#933b4b] hover:bg-[#fff0f2]" onClick={() => updateQuestion(q.id, { options: q.options.filter((_, i) => i !== oi), answerIndex: Math.min(q.answerIndex, q.options.length - 2) })} aria-label="Remove option"><X size={16} /></button>}
                      </div>
                    ))}
                    <p className="text-base text-[#60758e]">Select the correct answer on the left. {q.options.length < 6 && <button className="font-bold text-[#1e4fa3] underline" onClick={() => updateQuestion(q.id, { options: [...q.options, ''] })}>Add option</button>}</p>
                  </div>
                )}

                {q.kind === 'long' && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_120px]">
                    <label className="block font-semibold">Model answer<textarea className={`${controlClass} mt-2 min-h-20 resize-y`} value={q.modelAnswer} onChange={(e) => updateQuestion(q.id, { modelAnswer: e.target.value })} placeholder="Shown to the learner after they submit — you mark it later" /></label>
                    <label className="block font-semibold">Marks<input className={`${controlClass} mt-2`} type="number" min={1} max={50} value={q.marks} onChange={(e) => updateQuestion(q.id, { marks: Number(e.target.value) })} /></label>
                  </div>
                )}

                {q.kind === 'order' && (
                  <div className="mt-3 space-y-2">
                    <p className="text-base font-semibold text-[#536a84]">Steps in the CORRECT order — learners see them shuffled:</p>
                    {q.items.map((item, ii) => (
                      <div key={ii} className="flex items-center gap-2">
                        <span className="w-8 shrink-0 text-center font-bold text-[#60758e]">{ii + 1}.</span>
                        <input className={controlClass} value={item} onChange={(e) => updateQuestion(q.id, { items: q.items.map((s, i) => (i === ii ? e.target.value : s)) })} placeholder={`Step ${ii + 1}`} />
                        {q.items.length > 2 && <button className="flex size-11 shrink-0 items-center justify-center rounded-lg text-[#933b4b] hover:bg-[#fff0f2]" onClick={() => updateQuestion(q.id, { items: q.items.filter((_, i) => i !== ii) })} aria-label="Remove step"><X size={16} /></button>}
                      </div>
                    ))}
                    {q.items.length < 10 && <button className="font-bold text-[#1e4fa3] underline" onClick={() => updateQuestion(q.id, { items: [...q.items, ''] })}>Add step</button>}
                  </div>
                )}

                {q.kind === 'match' && (
                  <div className="mt-3 space-y-2">
                    <p className="text-base font-semibold text-[#536a84]">Pairs — learners match each term on the left to an answer on the right:</p>
                    {q.pairs.map((pair, pi) => (
                      <div key={pi} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                        <input className={controlClass} value={pair.left} onChange={(e) => updateQuestion(q.id, { pairs: q.pairs.map((p, i) => (i === pi ? { ...p, left: e.target.value } : p)) })} placeholder="Term" />
                        <input className={controlClass} value={pair.right} onChange={(e) => updateQuestion(q.id, { pairs: q.pairs.map((p, i) => (i === pi ? { ...p, right: e.target.value } : p)) })} placeholder="Match" />
                        {q.pairs.length > 2 ? <button className="flex size-11 items-center justify-center self-center rounded-lg text-[#933b4b] hover:bg-[#fff0f2]" onClick={() => updateQuestion(q.id, { pairs: q.pairs.filter((_, i) => i !== pi) })} aria-label="Remove pair"><X size={16} /></button> : <span />}
                      </div>
                    ))}
                    {q.pairs.length < 10 && <button className="font-bold text-[#1e4fa3] underline" onClick={() => updateQuestion(q.id, { pairs: [...q.pairs, { left: '', right: '' }] })}>Add pair</button>}
                  </div>
                )}

                {(q.kind === 'mcq' || q.kind === 'order' || q.kind === 'match') && (
                  <label className="mt-3 block font-semibold">Explanation <span className="font-normal text-[#60758e]">(shown after marking)</span><input className={`${controlClass} mt-2`} value={q.explanation} onChange={(e) => updateQuestion(q.id, { explanation: e.target.value })} placeholder="Why this is the right answer" /></label>
                )}
              </article>
            ))}
          </div>

          {formError && <p role="alert" className="mt-4 rounded-xl bg-[#fff0f2] px-4 py-3 font-semibold text-[#9a3345]">{formError}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <label className="block font-semibold">Publish<select className={`${controlClass} mt-2`} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as 'published' | 'draft' })}><option value="published">Publish now</option><option value="draft">Save as draft</option></select></label>
            <button className={primaryButton} onClick={() => void save()} disabled={pending}><Send size={17} /> {pending ? 'Saving…' : form.id ? 'Save changes' : 'Create test'}</button>
          </div>
        </section>
      )}

      {view === 'tests' && (
        quizError ? <p role="alert" className="rounded-xl bg-[#fff0f2] px-4 py-3 font-semibold text-[#9a3345]">Tests could not be loaded. Refresh and try again.</p>
        : isLoading ? <div className="h-32 animate-pulse rounded-2xl bg-[#e8f1fa]" />
        : quizList.length === 0 ? <div className="rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] p-8 text-center"><ClipboardList className="mx-auto text-[#1e4fa3]" size={34} /><p className="mt-3 text-lg text-[#536a84]">No tests yet. Create your first one — learners in this subject will see it under Tests.</p></div>
        : (
          <div className="overflow-x-auto rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] shadow-sm">
            <table className="w-full min-w-[720px] text-left text-lg">
              <thead><tr className="border-b border-[#d4e1ed] text-base uppercase tracking-wide text-[#60758e]"><th className="px-4 py-3">Test</th><th className="px-4 py-3">Subject</th><th className="px-4 py-3">Questions</th><th className="px-4 py-3">Attempts</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-[#d4e1ed]">
                {quizList.map((quiz) => (
                  <tr key={quiz.id} className="align-middle">
                    <td className="px-4 py-3"><span className="font-bold text-[#0f2748]">{quiz.title}</span><small className="block text-base text-[#60758e]">by {quiz.educatorName || 'Educator'} · {formatDate(quiz.createdAt)}</small></td>
                    <td className="px-4 py-3">{quiz.subject} · Term {quiz.term}</td>
                    <td className="px-4 py-3">{parseQuestions(quiz.questions).length}</td>
                    <td className="px-4 py-3"><button className="font-bold text-[#1e4fa3] underline" onClick={() => { setSubmissionQuizFilter(quiz.id); setView('submissions') }}>{submissionCounts.get(quiz.id) ?? 0}</button></td>
                    <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-base font-bold ${quiz.status === 'published' ? 'bg-[#dff2e8] text-[#17654f]' : 'bg-[#fff4df] text-[#8a6010]'}`}>{quiz.status}</span></td>
                    <td className="px-4 py-3"><div className="flex items-center justify-end gap-1">
                      <button className="flex size-11 items-center justify-center rounded-lg text-[#1e4fa3] hover:bg-[#dff0f7]" onClick={() => openEdit(quiz)} aria-label={`Edit ${quiz.title}`}><Pencil size={17} /></button>
                      <button className="flex size-11 items-center justify-center rounded-lg text-[#1e4fa3] hover:bg-[#dff0f7]" onClick={() => void toggleStatus(quiz)} aria-label={quiz.status === 'published' ? 'Unpublish' : 'Publish'} title={quiz.status === 'published' ? 'Unpublish' : 'Publish'}><Eye size={17} /></button>
                      <button className="flex size-11 items-center justify-center rounded-lg text-[#933b4b] hover:bg-[#fff0f2]" onClick={() => void remove(quiz)} aria-label={`Delete ${quiz.title}`}><Trash2 size={17} /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {view === 'submissions' && (
        <section aria-labelledby="submissions-heading">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 id="submissions-heading" className="text-xl font-extrabold">Who wrote</h3>
            <select className={`${controlClass} max-w-xs`} value={submissionQuizFilter} onChange={(e) => setSubmissionQuizFilter(e.target.value)} aria-label="Filter by test">
              <option value="all">All tests</option>
              {quizList.map((q) => <option key={q.id} value={q.id}>{q.title}</option>)}
            </select>
          </div>
          {filteredSubmissions.length === 0 ? <p className="rounded-xl bg-[#e8f1fa] px-4 py-5 text-lg text-[#536a84]">No submissions yet. They appear here as soon as a learner submits.</p> : (
            <div className="overflow-x-auto rounded-2xl border border-[#d4e1ed] bg-[#f4f9fd] shadow-sm">
              <table className="w-full min-w-[680px] text-left text-lg">
                <thead><tr className="border-b border-[#d4e1ed] text-base uppercase tracking-wide text-[#60758e]"><th className="px-4 py-3">Learner</th><th className="px-4 py-3">Test</th><th className="px-4 py-3">Score</th><th className="px-4 py-3">Submitted</th><th className="px-4 py-3" /></tr></thead>
                <tbody className="divide-y divide-[#d4e1ed]">
                  {filteredSubmissions.map((s) => {
                    const open = openSubmission === s.id
                    return (
                      <SubmissionBlock key={s.id} s={s} open={open} onToggle={() => setOpenSubmission(open ? null : s.id)} />
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </section>
  )
}

function SubmissionBlock({ s, open, onToggle }: { s: SubmissionRow; open: boolean; onToggle: () => void }) {
  const answers = useMemo(() => {
    try { return JSON.parse(s.answers) as Record<string, unknown> } catch { return {} }
  }, [s.answers])
  const pct = s.maxScore ? Math.round((s.score / s.maxScore) * 100) : 0
  return (
    <>
      <tr className="align-middle">
        <td className="px-4 py-3"><span className="font-bold text-[#0f2748]">{s.learnerName}</span><small className="block text-base text-[#60758e]">{s.learnerEmail}</small></td>
        <td className="px-4 py-3">{s.quiz?.title ?? 'Deleted test'}{s.quiz && <small className="block text-base text-[#60758e]">{s.quiz.subject}</small>}</td>
        <td className="px-4 py-3"><span className={`rounded-full px-3 py-1 font-bold ${pct >= 50 ? 'bg-[#dff2e8] text-[#17654f]' : 'bg-[#fff4df] text-[#8a6010]'}`}>{s.score}/{s.maxScore} ({pct}%)</span>{s.pendingMarks > 0 && <small className="block text-base text-[#8a6010]">{s.pendingMarks} marks to mark</small>}</td>
        <td className="px-4 py-3">{formatDate(s.createdAt)}</td>
        <td className="px-4 py-3"><button className={secondaryButton} onClick={onToggle}>{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />} Answers</button></td>
      </tr>
      {open && (
        <tr><td colSpan={5} className="bg-[#e8f1fa] px-4 py-4">
          <ul className="space-y-2">
            {Object.entries(answers).map(([qid, answer], i) => (
              <li key={qid} className="rounded-lg bg-[#f4f9fd] px-3 py-2 text-base">
                <span className="font-bold">Answer {i + 1}: </span>
                {Array.isArray(answer) ? answer.join(' → ') : typeof answer === 'object' && answer !== null ? Object.entries(answer as Record<string, string>).map(([l, r]) => `${l} = ${r}`).join(' · ') : typeof answer === 'number' ? `Option ${answer + 1}` : String(answer ?? '—')}
              </li>
            ))}
          </ul>
        </td></tr>
      )}
    </>
  )
}
