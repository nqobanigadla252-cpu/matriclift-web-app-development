import type { ReactNode } from 'react'
import { GraduationCap } from 'lucide-react'

const heroImage = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Matric%20Success%20Study%20Session-NNU6UHNhsGpC6RTXxG7H1yZJtVzDn5.png'

export function AuthShell({ children, topRight }: { children: ReactNode; topRight?: ReactNode }) {
  return (
    <main className="auth">
      <section className="auth-pane">
        <header className="auth-top">
          <span className="auth-wordmark"><span className="auth-mark"><GraduationCap size={18} /></span>Matric<b>Lift</b></span>
          {topRight}
        </header>
        <div className="auth-body">{children}</div>
        <footer className="auth-foot">© {new Date().getFullYear()} MatricLift · Grade 12 support in South Africa</footer>
      </section>
      <aside className="auth-aside" aria-hidden="true">
        <img src={heroImage} alt="" />
        <div className="auth-aside-copy">
          <p>Lessons, notes, past papers and memos for all eight subjects, organised by term.</p>
          <dl>
            <div><dt>8</dt><dd>Subjects</dd></div>
            <div><dt>4</dt><dd>Terms each</dd></div>
            <div><dt>1:1</dt><dd>Educator sessions</dd></div>
          </dl>
        </div>
      </aside>
    </main>
  )
}
