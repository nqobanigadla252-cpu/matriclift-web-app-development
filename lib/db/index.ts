import { PGlite } from '@electric-sql/pglite'
import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite'
import { drizzle as drizzlePostgresJs } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

const globalForDatabase = globalThis as typeof globalThis & {
  matricLiftSql?: postgres.Sql
  matricLiftPglite?: PGlite
}

// Demo mode: when DATABASE_URL is not set, run an embedded Postgres (PGlite)
// stored on disk. Point DATABASE_URL at Supabase to use the real database.
export const usesEmbeddedDatabase = !process.env.DATABASE_URL

// DATABASE_URL should target the Supavisor transaction-mode pooler (port 6543),
// which allows many concurrent clients. Transaction mode does not support
// prepared statements, so prepare is disabled on the client.
export const sql = usesEmbeddedDatabase
  ? undefined
  : (globalForDatabase.matricLiftSql ??= postgres(process.env.DATABASE_URL!, {
      prepare: false,
      max: 8,
      idle_timeout: 30,
      connect_timeout: 15,
    }))

export const pglite = usesEmbeddedDatabase
  ? (globalForDatabase.matricLiftPglite ??= new PGlite('./.pglite-data'))
  : undefined

export const localDb = pglite ? drizzlePglite(pglite, { schema }) : undefined

// Typed as NodePgDatabase — the query API surface is identical across drivers.
export const db = (localDb ?? drizzlePostgresJs(sql!, { schema })) as unknown as NodePgDatabase<typeof schema>
