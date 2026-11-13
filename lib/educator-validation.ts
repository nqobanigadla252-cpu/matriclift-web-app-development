const cleanText = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

export function cleanEducatorInput(body: Record<string, unknown>, userId: string) {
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

  return {
    name,
    subject: subjects,
    initials,
    color: colors[name.length % colors.length],
    bio,
    rating: rating.toFixed(1),
    fee,
    languages,
    availability,
    phone,
    whatsapp: whatsapp || phone,
    email,
    updatedAt: new Date(),
    photo: photo || null,
    feeNotes,
    visible,
  }
}
