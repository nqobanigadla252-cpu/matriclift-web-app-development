import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { isMatricLiftAdmin } from '@/lib/admin'
import { getBlob } from '@/lib/blob'
import { db } from '@/lib/db'
import { educators } from '@/lib/db/schema'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: RouteContext) {
  const session = await auth.api.getSession({ headers: request.headers })
  if (!session?.user) return NextResponse.json({ error: 'Sign in to view this photo.' }, { status: 401 })

  const { id } = await params
  const [educator] = await db.select().from(educators).where(eq(educators.id, id)).limit(1)
  if (!educator?.photo || (!educator.visible && !(educator.userId === session.user.id && isMatricLiftAdmin(session.user.email)))) {
    return NextResponse.json({ error: 'Photo not found.' }, { status: 404 })
  }

  const blob = await getBlob(educator.photo, { access: 'private' })
  if (!blob) return NextResponse.json({ error: 'Photo not found.' }, { status: 404 })

  return new NextResponse(blob.stream as BodyInit, {
    headers: {
      'Content-Type': blob.blob.contentType || 'image/jpeg',
      'Cache-Control': 'private, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
