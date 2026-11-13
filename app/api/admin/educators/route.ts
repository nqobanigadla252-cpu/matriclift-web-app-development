import { and, desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAdminFromRequest } from '@/lib/admin'
import { db } from '@/lib/db'
import { educators } from '@/lib/db/schema'

const cleanText = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

function educatorInput(body: Record<string, unknown>, userId: string) {
  const name = cleanText(body.name, 120)
  const subjects = Array.isArray(body.subjects)
    ? body.subjects.map((value) => cleanText(value, 80)).filter(Boolean).slice(0, 8).join(', ')
    : cleanText(body.subject, 240)
  const bio = cleanText(body.bio, 1200)
  const phone = cleanText(body.phone, 40)
  const whatsapp = cleanText(body.whatsapp, 40)
  const email = cleanText(body.email, 180).toLowerCase()
  const availability = cleanText(body.availability, 200)
  const languages = Array.isArray(body.languages)
    ? body.languages.map((value) => cleanText(value, 60)).filter(Boolean).slice(0, 8).join(', ')
    : cleanText(body.languages, 240)
  const fee = Number(body.fee)
  const rating = Number(body.rating)
  const photo = cleanText(body.photo, 512)
  const feeNotes = cleanText(body.feeNotes, 500)
  const visible = body.visible !== false

  if (!name || !subjects || !bio || !phone || !email || !availability || !languages || !Number.isInteger(fee) || fee < 0 || fee > 10000 || !Number.isFinite(rating) || rating < 0 || rating > 5) return null
  if (photo && !photo.startsWith(`matriclift/${userId}/educators/`)) return null

  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'ML'
  const colors = ['#d7e9f8', '#dff2f0', '#eee9ff', '#e5f2dd', '#ece8f7', '#f5e6e8']
  const color = colors[name.length % colors.length]

  return {
    name,
    subject: subjects,
    initials,
    color,
    bio,
    rating: rating.toFixed(1),
    fee,
    languages,
    availability,
    phone,
    whatsapp: whatsapp || phone,
    email,
    userId,
    updatedAt: new Date(),
    photo: photo || null,
    feeNotes,
    visible,
  }
}

export async function GET(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  const rows = await db.select().from(educators)
    .where(eq(educators.userId, admin.id))
    .orderBy(desc(educators.createdAt))

  return NextResponse.json(rows)
}

export async function POST(request: Request) {
  const admin = await getAdminFromRequest(request)
  if (!admin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 })

  try {
    const body = await request.json() as Record<string, unknown>
    const values = educatorInput(body, admin.id)
    if (!values) return NextResponse.json({ error: 'Check the educator details and try again.' }, { status: 400 })

    if (values.photo) {
      const { get } = await import('@vercel/blob')
      if (!(await get(values.photo, { access: 'private' }))) return NextResponse.json({ error: 'The educator photo could not be found.' }, { status: 400 })
    }

    const [created] = await db.insert(educators).values({
      ...values,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    }).returning()
    return NextResponse.json(created, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'The educator could not be saved.' }, { status: 500 })
  }
}
