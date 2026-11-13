import { headers } from 'next/headers'
import { MatricLiftApp } from '@/components/matriclift-app'
import { auth } from '@/lib/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export default async function Page() {
  const session = await auth.api.getSession({ headers: await headers() })
  const initialUser = session?.user ? { id: session.user.id, name: session.user.name, email: session.user.email } : null
  return <MatricLiftApp initialUser={initialUser} />
}
