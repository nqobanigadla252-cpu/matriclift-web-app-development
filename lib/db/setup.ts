import { eq } from 'drizzle-orm'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { db, localDb } from './index'
import { educators, users } from './schema'

// Embedded PGlite (no DATABASE_URL) is migrated automatically. For Supabase,
// run "pnpm drizzle-kit migrate". Demo admin + announcements are seeded on both.
export async function setupDatabase() {
  try {
    const { ensureStorage } = await import('@/lib/blob')
    await ensureStorage()
    if (localDb) await migrate(localDb, { migrationsFolder: './drizzle' })
    await seedDemoData()
  } catch (error) {
    console.error('MatricLift setup could not complete:', error)
  }
}

async function seedDemoData() {
  const adminEmail = (process.env.MATRICLIFT_ADMIN_EMAIL ?? 'admin@matriclift.co.za').trim().toLowerCase()

  let [admin]: ({ id: string } | undefined)[] = await db.select({ id: users.id }).from(users).where(eq(users.email, adminEmail)).limit(1)
  if (!admin) {
    const { auth } = await import('@/lib/auth')
    try {
      const result = await auth.api.signUpEmail({
        body: {
          name: 'MatricLift Admin',
          email: adminEmail,
          password: process.env.MATRICLIFT_ADMIN_PASSWORD ?? 'MatricLift-Demo-2026',
        },
      })
      admin = result?.user ? { id: result.user.id } : undefined
    } catch (error) {
      console.error('MatricLift demo admin account could not be created:', error)
    }
    if (!admin) [admin] = await db.select({ id: users.id }).from(users).where(eq(users.email, adminEmail)).limit(1)
  }
  if (!admin) return

  await db.update(users).set({ role: 'admin' }).where(eq(users.id, admin.id))

  const [anyEducator] = await db.select({ id: educators.id }).from(educators).limit(1)
  if (!anyEducator) {
    const seedEducators = [
      { name: 'N Ntuli', subject: 'Accounting', initials: 'NN', color: '#e9c7b2', phone: '27822648067', login: 'n.ntuli@matriclift.co.za' },
      { name: 'S Ntuli', subject: 'Mathematics, Economics', initials: 'SN', color: '#bfd5e8', phone: '27764336808', login: 's.ntuli@matriclift.co.za' },
      { name: 'N.Q Dlamini', subject: 'Business Studies, Mathematical Literacy', initials: 'ND', color: '#e8d5ab', phone: '27608611119', login: 'nq.dlamini@matriclift.co.za' },
      { name: 'P Phathakahle', subject: 'Physical Sciences', initials: 'PP', color: '#c6ddb8', phone: '27793178983', login: 'p.phathakahle@matriclift.co.za' },
      { name: 'Akhona', subject: 'Life Sciences', initials: 'A', color: '#d2c8e6', phone: '27606773268', login: 'akhona@matriclift.co.za' },
    ]
    const { auth: seedAuth } = await import('@/lib/auth')
    for (const item of seedEducators) {
      let educatorAccountId = admin.id
      try {
        const created = await seedAuth.api.signUpEmail({ body: { name: item.name, email: item.login, password: process.env.MATRICLIFT_EDUCATOR_PASSWORD ?? 'MatricLift-Teach-2026' } })
        if (created?.user) {
          educatorAccountId = created.user.id
          await db.update(users).set({ role: 'educator' }).where(eq(users.id, created.user.id))
        }
      } catch (error) {
        console.error(`MatricLift educator account for ${item.login} could not be created:`, error)
      }
      await db.insert(educators).values({
        id: crypto.randomUUID(), name: item.name, subject: item.subject, initials: item.initials, color: item.color,
        bio: 'Experienced Matric educator', rating: '', fee: 0, languages: '', availability: '', phone: item.phone,
        email: item.login, userId: educatorAccountId, createdAt: new Date(), updatedAt: new Date(),
        whatsapp: item.phone, photo: null, feeNotes: 'Ask educator', visible: true,
      })
    }
  }

  // Announcements, materials and requests come from the admin portal.
}
