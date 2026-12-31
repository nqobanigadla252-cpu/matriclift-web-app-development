'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, BookOpen, BriefcaseBusiness, Calculator, ChartNoAxesColumnIncreasing, Check, Eye, EyeOff, FlaskConical, Leaf, LoaderCircle, Map, Users, type LucideIcon } from 'lucide-react'
import { authClient } from '@/lib/auth-client'

const roles = ['Grade 12 learner', 'Matric rewrite']

const subjectOptions: { name: string; icon: LucideIcon; blurb: string }[] = [
  { name: 'Mathematics', icon: Calculator, blurb: 'Core maths' },
  { name: 'Accounting', icon: ChartNoAxesColumnIncreasing, blurb: 'Ledgers & reports' },
  { name: 'Mathematical Literacy', icon: BookOpen, blurb: 'Everyday maths' },
  { name: 'Physical Sciences', icon: FlaskConical, blurb: 'Physics & chemistry' },
  { name: 'Economics', icon: BriefcaseBusiness, blurb: 'Markets & money' },
  { name: 'Life Sciences', icon: Leaf, blurb: 'Biology' },
  { name: 'Geography', icon: Map, blurb: 'Places & climate' },
  { name: 'Business Studies', icon: Users, blurb: 'Business & management' },
]

export function LearnerAuthForm({ role, onRoleChange, onAuthenticated }: { role: string; onRoleChange: (role: string) => void; onAuthenticated: (name: string, email: string) => void }) {
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const [step, setStep] = useState<'details' | 'subjects'>('details')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const signingUp = mode === 'sign-up'

  const switchMode = (next: 'sign-in' | 'sign-up') => { setMode(next); setStep('details'); setError('') }
  const toggleSubject = (subject: string) => setPicked((current) => current.includes(subject) ? current.filter((item) => item !== subject) : [...current, subject])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (signingUp && step === 'details') { setStep('subjects'); return }
    if (signingUp && !picked.length) { setError('Choose at least one subject to continue.'); return }
    setBusy(true)
    try {
      const result = signingUp
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password, subjects: JSON.stringify(picked) } as Parameters<typeof authClient.signUp.email>[0])
        : await authClient.signIn.email({ email: email.trim(), password })
      if (result.error) {
        setError(result.error.message || 'We could not sign you in. Check your details and try again.')
        return
      }
      const accountName = result.data?.user?.name || name.trim() || email.split('@')[0] || 'Learner'
      onAuthenticated(accountName, email.trim())
    } catch {
      setError('We could not connect right now. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (signingUp && step === 'subjects') {
    return (
      <>
        <h1 className="auth-title">What are you studying?</h1>
        <p className="auth-sub">Pick your subjects — we will only show what matters to you. You can choose more than one.</p>
        <form className="auth-form" onSubmit={submit}>
          <div className="auth-subjects" role="group" aria-label="Choose your subjects">
            {subjectOptions.map(({ name: subject, icon: Icon, blurb }) => {
              const active = picked.includes(subject)
              return (
                <button type="button" key={subject} aria-pressed={active} onClick={() => toggleSubject(subject)}>
                  <Icon size={18} />
                  <span><strong>{subject}</strong><small>{blurb}</small></span>
                  <span className="auth-subject-check">{active && <Check size={14} />}</span>
                </button>
              )
            })}
          </div>
          {error && <p role="alert" className="auth-error">{error}</p>}
          <div className="auth-actions">
            <button type="button" className="auth-back" onClick={() => setStep('details')}><ArrowLeft size={15} /> Back</button>
            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? <><LoaderCircle className="animate-spin" size={17} /> Please wait</> : <>{picked.length ? `Start with ${picked.length} subject${picked.length > 1 ? 's' : ''}` : 'Choose subjects'} <ArrowRight size={16} /></>}
            </button>
          </div>
        </form>
      </>
    )
  }

  return (
    <>
      <h1 className="auth-title">{signingUp ? 'Create your account' : 'Sign in'}</h1>
      <p className="auth-sub">{signingUp ? 'Free access to study material for your Matric subjects.' : 'Pick up where you left off.'}</p>

      <div className="auth-tabs" role="tablist" aria-label="Account">
        <button type="button" role="tab" aria-selected={!signingUp} onClick={() => switchMode('sign-in')}>Sign in</button>
        <button type="button" role="tab" aria-selected={signingUp} onClick={() => switchMode('sign-up')}>Create account</button>
      </div>

      <form className="auth-form" onSubmit={submit}>
        {signingUp && (
          <>
            <fieldset className="auth-field">
              <legend>I am a</legend>
              <div className="auth-segment">
                {roles.map((item) => <button type="button" key={item} aria-pressed={role === item} onClick={() => onRoleChange(item)}>{item}</button>)}
              </div>
            </fieldset>
            <label className="auth-field">Full name<input autoComplete="name" required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} /></label>
          </>
        )}
        <label className="auth-field">Email<input type="email" autoComplete="email" required maxLength={180} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="auth-field">
          <span className="auth-field-row">Password{signingUp && <small>8+ characters</small>}</span>
          <span className="auth-password">
            <input type={showPassword ? 'text' : 'password'} autoComplete={signingUp ? 'new-password' : 'current-password'} required minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </span>
        </label>
        {error && <p role="alert" className="auth-error">{error}</p>}
        <button className="auth-submit" type="submit" disabled={busy}>
          {busy ? <><LoaderCircle className="animate-spin" size={17} /> Please wait</> : <>{signingUp ? 'Continue' : 'Sign in'} <ArrowRight size={16} /></>}
        </button>
      </form>

      <p className="auth-alt">Teaching on MatricLift? <Link href="/admin/login">Educator sign in</Link></p>
    </>
  )
}
