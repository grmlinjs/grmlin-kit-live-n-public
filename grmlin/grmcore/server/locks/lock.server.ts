// ============================================================
// withLock: one at a time, across every server
// ============================================================
// Functions, Workers and Node processes run side by side, so "check, then
// write" can run twice at once and both see "nothing there yet". Wrap it:
//
//   await withLock(`personal-space:${user.id}`, async () => {
//     if (!(await hasSpaces(user.id))) await createSpace(user)
//   })
//
// The lock is a row in grm_lock (neon/schema/system.ts), so it works on every
// driver, including Neon's HTTP driver on Cloudflare, which has no sessions.
// Times come from the database clock, so servers with drifting clocks agree.
// A holder that crashes frees the lock when `holdMs` runs out.
// ============================================================
import { and, eq, lt, sql } from "drizzle-orm"

import { db, schema } from "~neon/db.server"

export class LockTimeoutError extends Error {
  constructor(key: string) {
    super(`Waited too long for "${key}": something else is still doing it.`)
  }
}

export type LockOptions = {
  /** How long the lock lasts if the holder never lets go. Longer than the work. */
  holdMs?: number
  /** How long to wait for someone else's lock before giving up. */
  waitMs?: number
}

/** Take the lock, or null when someone else holds it. */
async function take(key: string, owner: string, holdMs: number) {
  const t = schema.grmLock
  const until = sql`now() + ${holdMs}::int * interval '1 millisecond'`
  const rows = await db()
    .insert(t)
    .values({ key, owner, expiresAt: until })
    .onConflictDoUpdate({
      target: t.key,
      set: { owner, expiresAt: until },
      // Only a lock that has run out can be taken over.
      setWhere: lt(t.expiresAt, sql`now()`),
    })
    .returning({ owner: t.owner })
  return rows[0]?.owner === owner
}

/** Run `fn` while holding `key`; others with the same key wait their turn. */
export async function withLock<T>(
  key: string,
  fn: () => Promise<T>,
  { holdMs = 30_000, waitMs = 10_000 }: LockOptions = {}
): Promise<T> {
  const owner = crypto.randomUUID()
  const giveUpAt = Date.now() + waitMs
  for (let pause = 25; !(await take(key, owner, holdMs));) {
    if (Date.now() + pause > giveUpAt) throw new LockTimeoutError(key)
    await new Promise((r) => setTimeout(r, pause))
    pause = Math.min(pause * 2, 400)
  }
  try {
    return await fn()
  } finally {
    const t = schema.grmLock
    await db()
      .delete(t)
      .where(and(eq(t.key, key), eq(t.owner, owner)))
      .catch((error) => console.error(`[lock] release ${key}`, error))
  }
}
