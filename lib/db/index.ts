import { PGlite } from '@electric-sql/pglite'
import { drizzle as drizzleNodePostgres, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite'
import { Pool } from 'pg'
import * as schema from './schema'

const globalForDatabase = globalThis as typeof globalThis & {
  matricLiftPool?: Pool
  matricLiftPglite?: PGlite
}

// Demo mode: when DATABASE_URL is not set, run an embedded Postgres (PGlite)
// stored on disk. Point DATABASE_URL at Supabase to use the real database.
export const usesEmbeddedDatabase = !process.env.DATABASE_URL

export const pool = usesEmbeddedDatabase
  ? undefined
  : (globalForDatabase.matricLiftPool ??= new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 8,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    }))

export const pglite = usesEmbeddedDatabase
  ? (globalForDatabase.matricLiftPglite ??= new PGlite('./.pglite-data'))
  : undefined

export const localDb = pglite ? drizzlePglite(pglite, { schema }) : undefined

export const db = (localDb ?? drizzleNodePostgres(pool!, { schema })) as NodePgDatabase<typeof schema>
