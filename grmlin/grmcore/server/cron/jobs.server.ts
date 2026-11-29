// ============================================================
// Cron jobs: the code behind grmlin.config.ts → cron
// ============================================================
// One function per job, named like its key in the config. Return anything
// JSON-friendly: it's logged and shown in Studio → Cron when you run it.
// Keep jobs idempotent (safe to run twice) and quick; platforms give
// scheduled runs a time limit (Netlify 30s, Cloudflare 15 min on paid plans).
//
// Add a job:
//   1. grmlin.config.ts → cron: { "weekly-digest": "0 9 * * 1" }
//   2. here → "weekly-digest": async () => { … }
//   3. try it: Studio → Cron → Run now
// ============================================================

import { and, eq, lt } from "drizzle-orm"

import { db, schema } from "~neon/db.server"

export type CronJob = (ctx: {
  /** When the run was scheduled (or started, for manual runs). */
  scheduledAt: Date
}) => Promise<unknown>

const days = (n: number) => new Date(Date.now() - n * 864e5)

/**
 * How long the audit log keeps a row. A year covers "who did this, and
 * when?" for most questions; raise it if your customers need longer.
 */
export const AUDIT_KEEP_DAYS = 365

export const jobs: Record<string, CronJob> = {
  /** Housekeeping: drop rows nobody can use any more. */
  cleanup: async () => {
    const d = db()
    const now = new Date()
    const sessions = await d
      .delete(schema.session)
      .where(lt(schema.session.expiresAt, now))
      .returning({ id: schema.session.id })
    const verifications = await d
      .delete(schema.verification)
      .where(lt(schema.verification.expiresAt, now))
      .returning({ id: schema.verification.id })
    // Expired invitations stay visible for a month (so "it expired" is
    // explainable), then go.
    const invitations = await d
      .delete(schema.invitation)
      .where(
        and(
          eq(schema.invitation.status, "pending"),
          lt(schema.invitation.expiresAt, days(30))
        )
      )
      .returning({ id: schema.invitation.id })
    // Webhook ids are only needed to drop duplicate deliveries (retries stop
    // after a few days).
    const billingEvents = await d
      .delete(schema.billingEvent)
      .where(lt(schema.billingEvent.receivedAt, days(90)))
      .returning({ id: schema.billingEvent.id })
    // Rate-limit windows are a minute long; a day-old counter is dead weight.
    const rateLimits = await d
      .delete(schema.rateLimit)
      .where(lt(schema.rateLimit.lastRequest, Date.now() - 864e5))
      .returning({ id: schema.rateLimit.id })
    const requestRates = await d
      .delete(schema.requestRate)
      .where(lt(schema.requestRate.windowStart, days(1)))
      .returning({ key: schema.requestRate.key })
    // The outbox guards against repeats within days (overlapping jobs, retries);
    // after 90 days a row is history nobody reads.
    const outboxRows = await d
      .delete(schema.emailOutbox)
      .where(lt(schema.emailOutbox.createdAt, days(90)))
      .returning({ id: schema.emailOutbox.id })
    // A lock past its time is free anyway; this only tidies the table.
    const locks = await d
      .delete(schema.grmLock)
      .where(lt(schema.grmLock.expiresAt, now))
      .returning({ key: schema.grmLock.key })
    const auditRows = await d
      .delete(schema.auditLog)
      .where(lt(schema.auditLog.at, days(AUDIT_KEEP_DAYS)))
      .returning({ id: schema.auditLog.id })
    return {
      sessions: sessions.length,
      requestRates: requestRates.length,
      auditRows: auditRows.length,
      outboxRows: outboxRows.length,
      locks: locks.length,
      rateLimits: rateLimits.length,
      verifications: verifications.length,
      invitations: invitations.length,
      billingEvents: billingEvents.length,
    }
  },
}
