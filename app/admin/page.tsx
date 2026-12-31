import { redirect } from 'next/navigation'
import { AdminPortal } from '@/components/admin-portal'
import { getAdminFromPage, getEducatorSubjectScope } from '@/lib/admin'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const admin = await getAdminFromPage()
  if (!admin) redirect('/admin/login?access=denied')
  const allowedSubjects = await getEducatorSubjectScope(admin)
  return <AdminPortal adminId={admin.id} adminName={admin.name} canManageUsers={admin.canManageUsers} allowedSubjects={allowedSubjects ?? undefined} />
}
