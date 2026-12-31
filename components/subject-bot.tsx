'use client'

import { FileText, MessageCircleQuestion, Send, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { respond, type BotContext } from '@/lib/bot/engine'
import { getKnowledge } from '@/lib/bot/knowledge'
import type { BotResource, QuizQuestion } from '@/lib/bot/types'

type QuizState = { topicId: string; questions: QuizQuestion[]; index: number; picked: number | null; correct: number; done: boolean }

type ChatMsg =
  | { role: 'user'; text: string }
  | { role: 'bot'; text: string; steps?: { title: string; steps: string[] }; resources?: BotResource[]; quiz?: QuizState }

export function SubjectBot({ subjectName, subjects, materials }: { subjectName?: string; subjects: string[]; materials: { id: string; title: string; fileName: string; subject: string; term: number }[] }) {
  const [activeSubject, setActiveSubject] = useState(subjectName ?? '')
  useEffect(() => { if (subjectName) setActiveSubject(subjectName) }, [subjectName])
  const knowledge = useMemo(() => activeSubject ? getKnowledge(activeSubject) : null, [activeSubject])
  const locked = Boolean(subjectName)
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const contextRef = useRef<BotContext>({ lastTopicId: null })
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const subjectResources = useMemo<BotResource[]>(() => materials.filter((item) => item.subject === activeSubject).map((item) => ({ id: item.id, title: item.title, fileName: item.fileName, subject: item.subject, term: item.term })), [materials, activeSubject])

  const pickSubject = (name: string) => {
    setActiveSubject(name)
    setMessages([])
    contextRef.current = { lastTopicId: null }
  }

  useEffect(() => {
    setMessages([])
    contextRef.current = { lastTopicId: null }
  }, [activeSubject])

  useEffect(() => {
    if (open) {
      setMessages((current) => {
        if (current.length) return current
        if (activeSubject) return [{ role: 'bot', text: `Hi! I'm your ${activeSubject} study buddy. Ask me about a topic — like "${knowledge?.topics[0]?.title ?? 'anything'}" — say "quiz me", or paste a calculation and I'll show the working.` }]
        return [{ role: 'bot', text: `Hi! I'm your study buddy. Which subject do you want to work on?` }]
      })
      setTimeout(() => inputRef.current?.focus(), 60)
    }
  }, [open, activeSubject, knowledge])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (locked && !knowledge) return null

  const applyReplies = (turn: ReturnType<typeof respond>) => {
    contextRef.current = turn.context
    for (const reply of turn.replies) {
      if (reply.kind === 'text') setMessages((m) => [...m, { role: 'bot', text: reply.text }])
      else if (reply.kind === 'steps') setMessages((m) => [...m, { role: 'bot', text: reply.title, steps: reply }])
      else if (reply.kind === 'resources') setMessages((m) => [...m, { role: 'bot', text: reply.text, resources: reply.resources }])
      else if (reply.kind === 'quiz') {
        const topic = knowledge?.topics.find((item) => item.id === reply.topicId)
        if (topic?.quiz.length) {
          const picked = [...topic.quiz].sort(() => Math.random() - 0.5).slice(0, Math.min(3, topic.quiz.length))
          setMessages((m) => [...m, { role: 'bot', text: `Quiz time — ${topic.title}. Pick your answer:`, quiz: { topicId: topic.id, questions: picked, index: 0, picked: null, correct: 0, done: false } }])
        }
      }
    }
  }

  const send = (text: string) => {
    const value = text.trim()
    if (!value) return
    setMessages((m) => [...m, { role: 'user', text: value }])
    setInput('')
    if (!knowledge) {
      const guess = subjects.find((name) => name.toLowerCase() === value.toLowerCase())
        ?? subjects.find((name) => name.toLowerCase().includes(value.toLowerCase()) || value.toLowerCase().includes(name.toLowerCase().split(' ')[0]))
      if (guess) {
        pickSubject(guess)
        setMessages((m) => [...m, { role: 'bot', text: `Great — ${guess}! Ask me about a topic, say "quiz me", or paste a calculation.` }])
      } else {
        setMessages((m) => [...m, { role: 'bot', text: `I didn't catch a subject there. Pick one below, or type its name.` }])
      }
      return
    }
    applyReplies(respond(value, contextRef.current, knowledge, subjectResources))
  }

  const pickAnswer = (msgIndex: number, optionIndex: number) => {
    setMessages((current) => current.map((msg, i) => {
      if (i !== msgIndex || msg.role !== 'bot' || !msg.quiz || msg.quiz.picked !== null) return msg
      const quiz = msg.quiz
      const question = quiz.questions[quiz.index]
      const correct = optionIndex === question.answerIndex
      const next = quiz.index + 1
      return { ...msg, quiz: { ...quiz, picked: optionIndex, correct: quiz.correct + (correct ? 1 : 0), done: next >= quiz.questions.length } }
    }))
  }

  const advanceQuiz = (msgIndex: number) => {
    setMessages((current) => current.map((msg, i) => {
      if (i !== msgIndex || msg.role !== 'bot' || !msg.quiz) return msg
      return { ...msg, quiz: { ...msg.quiz, index: msg.quiz.index + 1, picked: null } }
    }))
  }

  return <>
    <button className="bot-fab" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Ask your ${activeSubject} study buddy`}>
      <MessageCircleQuestion size={20} /><span>{activeSubject ? `Ask ${activeSubject}` : 'Ask a question'}</span>
    </button>
    {open && <div className="bot-backdrop" onClick={() => setOpen(false)}><section className="bot-panel" role="dialog" aria-modal="true" aria-label={`${activeSubject} study bot`} onClick={(event) => event.stopPropagation()}>
      <header className="bot-head">
        <div>
          {locked
            ? <strong>{activeSubject} buddy</strong>
            : subjects.length > 1
              ? <select className="bot-subject-select" value={activeSubject} onChange={(event) => pickSubject(event.target.value)} aria-label="Choose a subject"><option value="" disabled>Study buddy — pick a subject</option>{subjects.map((name) => <option key={name}>{name}</option>)}</select>
              : <strong>Study buddy</strong>}
          <small>Study help — offline, no data used</small>
        </div>
        <button onClick={() => setOpen(false)} aria-label="Close study bot"><X size={17} /></button>
      </header>
      <div className="bot-messages" ref={listRef} aria-live="polite">
        {messages.map((msg, i) => <div key={i} className={`bot-row ${msg.role}`}>
          <div className="bot-bubble">
            <p>{msg.text}</p>
            {msg.role === 'bot' && msg.steps && <ol className="bot-steps">{msg.steps.steps.map((step, j) => <li key={j}>{step}</li>)}</ol>}
            {msg.role === 'bot' && msg.resources?.map((res) => <a key={res.id} className="bot-resource" href={`/api/materials/${encodeURIComponent(res.id)}/file`}><FileText size={15} /><span><strong>{res.title}</strong><small>{res.fileName} · Term {res.term}</small></span></a>)}
            {msg.role === 'bot' && msg.quiz && <QuizCard quiz={msg.quiz} onPick={(option) => pickAnswer(i, option)} onNext={() => advanceQuiz(i)} onRestart={() => send('quiz me')} />}
          </div>
        </div>)}
      </div>
      <div className="bot-chips">
        {knowledge
          ? <><button onClick={() => send('quiz me')}>Quiz me</button><button onClick={() => send('give me an example')}>Example</button><button onClick={() => send('explain that more simply')}>Explain simpler</button></>
          : subjects.map((name) => <button key={name} onClick={() => pickSubject(name)}>{name}</button>)}
      </div>
      <form className="bot-input" onSubmit={(event) => { event.preventDefault(); send(input) }}>
        <input ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} placeholder={`Ask about ${activeSubject}…`} aria-label={`Ask a ${activeSubject} question`} />
        <button type="submit" aria-label="Send" disabled={!input.trim()}><Send size={16} /></button>
      </form>
    </section></div>}
  </>
}

function QuizCard({ quiz, onPick, onNext, onRestart }: { quiz: QuizState; onPick: (i: number) => void; onNext: () => void; onRestart: () => void }) {
  const question = quiz.questions[quiz.index]
  if (quiz.done) {
    return <div className="bot-quiz"><p className="quiz-result">You scored {quiz.correct}/{quiz.questions.length} {quiz.correct === quiz.questions.length ? '— perfect!' : quiz.correct >= quiz.questions.length / 2 ? '— solid work.' : '— keep practising, you\'ll get there.'}</p><button className="quiz-next" onClick={onRestart}>Try again</button></div>
  }
  return <div className="bot-quiz">
    <p className="quiz-progress">Question {quiz.index + 1} of {quiz.questions.length}</p>
    <p className="quiz-question">{question.question}</p>
    <div className="quiz-options">{question.options.map((option, i) => {
      const state = quiz.picked === null ? '' : i === question.answerIndex ? 'right' : i === quiz.picked ? 'wrong' : ''
      return <button key={i} className={`quiz-option ${state}`} onClick={() => onPick(i)} disabled={quiz.picked !== null}>{option}</button>
    })}</div>
    {quiz.picked !== null && <p className="quiz-explain">{quiz.picked === question.answerIndex ? 'Correct! ' : 'Not quite. '}{question.explanation}</p>}
    {quiz.picked !== null && quiz.index + 1 < quiz.questions.length && <button className="quiz-next" onClick={onNext}>Next question</button>}
    {quiz.picked !== null && quiz.index + 1 >= quiz.questions.length && <button className="quiz-next" onClick={onNext}>See my score</button>}
  </div>
}
