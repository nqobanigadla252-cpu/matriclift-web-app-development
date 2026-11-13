import { redirect } from 'next/navigation'
import { AdminLoginForm } from '@/components/admin-login-form'
import { getAdminFromPage } from '@/lib/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type LoginPageProps = { searchParams: Promise<{ access?: string }> }

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const admin = await getAdminFromPage()
  if (admin) redirect('/admin')
  const params = await searchParams
  return <AdminLoginForm accessDenied={params.access === 'denied'} />
}
