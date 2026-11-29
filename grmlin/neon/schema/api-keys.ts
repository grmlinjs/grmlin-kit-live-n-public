// ============================================================
// API keys: the same /api endpoints from other servers, with a token
// ============================================================
//   curl https://acme.com/api/spaces/grmlin/sites -H "Authorization: Bearer grm_live_…"
//
// A space key works on /api/spaces/<its slug>/… with the role it was given.
// A platform key (space_id null) works on /api/admin/… and /api/studio/….
// Only a SHA-256 hash of the token is stored; the token is shown once.
// See grmcore/server/api-keys/api-keys.server.ts.
// ============================================================
import { index, integer, pgTable, text, timestamp } from "drizzle-orm/pg-core"

import { organization } from "./auth"

export const apiKey = pgTable(
  "api_key",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    /** The start of the token ("grm_live_a1b2"), to tell keys apart. */
    prefix: text("prefix").notNull(),
    /** SHA-256 of the whole token, hex. */
    hash: text("hash").notNull().unique(),
    /** The space it belongs to; null = a platform key (Studio). */
    spaceId: text("space_id").references(() => organization.id, {
      onDelete: "cascade",
    }),
    /** The space role it acts with (grmlin.config.ts → roles), or "admin" for platform keys. */
    role: text("role").notNull(),
    createdBy: text("created_by"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    lastUsedAt: timestamp("last_used_at"),
    expiresAt: timestamp("expires_at"),
    revokedAt: timestamp("revoked_at"),
  },
  (t) => [index("api_key_space_id_idx").on(t.spaceId)]
)

/** Requests per key in the current minute (grmlin.config.ts → apiKeys). */
export const apiKeyRate = pgTable("api_key_rate", {
  keyId: text("key_id")
    .primaryKey()
    .references(() => apiKey.id, { onDelete: "cascade" }),
  windowStart: timestamp("window_start").notNull(),
  count: integer("count").notNull(),
})
