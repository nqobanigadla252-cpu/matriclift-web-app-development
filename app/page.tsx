import { headers } from 'next/headers'
import { MatricLiftApp } from '@/components/matriclift-app'
import { auth } from '@/lib/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export default async function Page() {
  const session = await auth.api.getSession({ headers: await headers() })
  const parseSubjects = (raw: unknown) => {
    if (typeof raw !== 'string') return [] as string[]
    try { return Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) as string[] : [] } catch { return [] }
  }
  const initialUser = session?.user
    ? { id: session.user.id, name: session.user.name, email: session.user.email, subjects: parseSubjects((session.user as { subjects?: unknown }).subjects) }
    : null
  return <MatricLiftApp initialUser={initialUser} />
}
