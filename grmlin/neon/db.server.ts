// ============================================================
// Database client — Lakebase Postgres on Neon + Drizzle
// ============================================================
// Uses the POOLED connection string (DATABASE_URL) for app traffic. Migrations
// use the direct one (DATABASE_URL_UNPOOLED) — see neon/drizzle.config.ts.
//
// The driver follows the runtime, call sites never change:
//   Node / Netlify / Bun   → node-postgres pool (TCP)
//   Cloudflare Workers     → Neon's HTTP driver (stateless, no socket shared
//                            between requests, which Workers forbid)
// The HTTP driver has no interactive transactions (db.transaction). For writes
// that must land together, use atomic() below: it works on both drivers. For
// read-then-write logic inside one transaction on Workers, use Hyperdrive + pg.
//
// Created lazily so importing this module (e.g. while prerendering marketing
// pages at build time) never requires database credentials.
// ============================================================

import { neon } from "@neondatabase/serverless"
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http"
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import * as schema from "~neon/schema"
import { env } from "~grmcore/server/env.server"

export type Database = NodePgDatabase<typeof schema>

let instance: { db: Database; pool?: Pool; url: string } | undefined

const onWorkers =
  typeof navigator !== "undefined" &&
  navigator.userAgent === "Cloudflare-Workers"

/** Neon URLs say sslmode=require; ask for full certificate verification explicitly
 * (node-postgres treats them the same and warns otherwise). */
const strictSsl = (url: string) =>
  url.replace(/sslmode=(require|prefer|verify-ca)\b/, "sslmode=verify-full")

function connect() {
  const url = strictSsl(env().DATABASE_URL)
  // New URL (dev: switched Neon branch / edited in Studio) → fresh pool.
  if (instance && instance.url !== url) {
    void instance.pool?.end().catch(() => {})
    instance = undefined
  }
  if (!instance && onWorkers) {
    // Same query builder API; the result types differ only in driver metadata.
    instance = {
      url,
      db: drizzleHttp(neon(url), {
        schema,
        casing: "snake_case",
      }) as unknown as Database,
    }
  }
  if (!instance) {
    const pool = new Pool({
      connectionString: url,
      max: 10,
      // Neon scales compute to zero; drop idle clients before the server does.
      idleTimeoutMillis: 30_000,
    })
    instance = {
      pool,
      url,
      db: drizzle(pool, { schema, casing: "snake_case" }),
    }
  }
  return instance
}

/** The app's Drizzle client. */
export function db(): Database {
  return connect().db
}

/**
 * Several writes that land together or not at all, on every driver:
 *   await atomic((d) => [d.insert(ticket).values(t), d.insert(message).values(m)])
 * Build the queries from `d` and don't await them; they run in order.
 */
export async function atomic(
  build: (d: Database) => readonly PromiseLike<unknown>[]
): Promise<void> {
  const { db: d } = connect()
  if (onWorkers) {
    // The HTTP driver sends a batch as one transaction.
    const http = d as unknown as {
      batch(q: readonly unknown[]): Promise<unknown>
    }
    await http.batch(build(d))
    return
  }
  await d.transaction(async (tx) => {
    for (const query of build(tx as unknown as Database)) await query
  })
}

export { schema }
