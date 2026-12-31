'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { AuthShell } from '@/components/auth-shell'

export function AdminLoginForm({ accessDenied = false }: { accessDenied?: boolean }) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(accessDenied ? 'This account does not have access to the educator portal.' : '')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const result = await authClient.signIn.email({ email: email.trim(), password })
      if (result.error) {
        setError(result.error.message || 'We could not sign you in. Check your details and try again.')
        return
      }
      router.push('/admin')
      router.refresh()
    } catch {
      setError('We could not connect right now. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell topRight={<Link href="/" className="auth-top-link"><ArrowLeft size={15} /> Learner sign in</Link>}>
      <h1 className="auth-title">Educator sign in</h1>
      <p className="auth-sub">Manage materials, educators and session requests.</p>
      <form onSubmit={submit} className="auth-form">
        <label className="auth-field">Email<input autoComplete="email" type="email" required maxLength={180} value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label className="auth-field">
          Password
          <span className="auth-password">
            <input autoComplete="current-password" type={showPassword ? 'text' : 'password'} required minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </span>
        </label>
        {error && <p role="alert" className="auth-error">{error}</p>}
        <button type="submit" disabled={busy} className="auth-submit">{busy ? <><LoaderCircle className="animate-spin" size={17} /> Signing in</> : <>Sign in <ArrowRight size={16} /></>}</button>
      </form>
      <p className="auth-alt">Access is limited to the approved project email. To set it up, create a learner account with that email first.</p>
    </AuthShell>
  )
}
