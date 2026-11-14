import { desc, ne } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/admin'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'

export async function GET(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const rows = await db.select({ id: users.id, name: users.name, email: users.email, createdAt: users.createdAt })
      .from(users)
      .where(ne(users.email, admin.email))
      .orderBy(desc(users.createdAt))
      .limit(100)
    return NextResponse.json(rows)
  } catch {
    return NextResponse.json({ error: 'Learners could not be loaded.' }, { status: 500 })
  }
}
