// ============================================================
// Space slug history: renamed spaces keep their old URLs
// ============================================================
// When a space's slug changes, the old one lands here: /space/<old> redirects
// to the current slug, and no other space can take it for RETIRED_SLUG_DAYS
// (grmcore/spaces.ts). Written by the Better Auth hooks in grmcore/server/auth.
// ============================================================
import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core"

import { organization } from "./auth"

export const spaceSlug = pgTable(
  "space_slug",
  {
    /** The old slug. */
    slug: text("slug").primaryKey(),
    spaceId: text("space_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    retiredAt: timestamp("retired_at").defaultNow().notNull(),
  },
  (t) => [index("space_slug_space_id_idx").on(t.spaceId)]
)
