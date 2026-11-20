const cleanText = (value: unknown, maxLength: number) => typeof value === 'string' ? value.trim().slice(0, maxLength) : ''

export function normalizeSouthAfricanNumber(value: string): string | null {
  const compact = value.trim().replace(/[\s()-]/g, '')
  if (/^0\d{9}$/.test(compact)) return `27${compact.slice(1)}`
  if (/^\+27\d{9}$/.test(compact)) return compact.slice(1)
  if (/^27\d{9}$/.test(compact)) return compact
  return null
}

export function formatSouthAfricanNumber(value: string): string {
  const international = normalizeSouthAfricanNumber(value)
  if (!international) return value
  const digits = international.slice(2)
  return `0${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`
}

export function cleanEducatorInput(body: Record<string, unknown>, userId: string) {
  const name = cleanText(body.name, 120)
  const subjects = Array.isArray(body.subjects)
    ? body.subjects.map((value) => cleanText(value, 80)).filter(Boolean).slice(0, 8).join(', ')
    : cleanText(body.subject, 240)
  const bio = cleanText(body.bio, 1200) || 'Experienced Matric educator'
  const rawPhone = cleanText(body.phone, 40)
  const rawWhatsapp = cleanText(body.whatsapp, 40) || rawPhone
  const phone = normalizeSouthAfricanNumber(rawPhone)
  const whatsapp = normalizeSouthAfricanNumber(rawWhatsapp)
  const email = cleanText(body.email, 180).toLowerCase()
  const availability = cleanText(body.availability, 200)
  const languages = Array.isArray(body.languages)
    ? body.languages.map((value) => cleanText(value, 60)).filter(Boolean).slice(0, 8).join(', ')
    : cleanText(body.languages, 240)
  const fee = body.fee === '' || body.fee == null ? 0 : Number(body.fee)
  const rawRating = cleanText(body.rating, 10)
  const rating = rawRating ? Number(rawRating) : null
  const photo = cleanText(body.photo, 512)
  const feeNotes = cleanText(body.feeNotes, 500) || 'Ask educator'
  const visible = body.visible !== false

  if (!name || !subjects || !phone || !whatsapp || !Number.isInteger(fee) || fee < 0 || fee > 10000 || (rating !== null && (!Number.isFinite(rating) || rating < 0 || rating > 5))) return null
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null
  if (photo && !photo.startsWith(`matriclift/${userId}/educators/`)) return null

  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'ML'
  const colors = ['#d7e9f8', '#dff2f0', '#eee9ff', '#e5f2dd', '#ece8f7', '#f5e6e8']

  return {
    name,
    subject: subjects,
    initials,
    color: colors[name.length % colors.length],
    bio,
    rating: rating === null ? '' : rating.toFixed(1),
    fee,
    languages,
    availability,
    phone,
    whatsapp,
    email,
    updatedAt: new Date(),
    photo: photo || null,
    feeNotes,
    visible,
  }
}
