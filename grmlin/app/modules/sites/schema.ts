// ============================================================
// Sites: public pages on <slug>.<domain>, owned by a space (workspace)
// ============================================================

import {
  boolean,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core"

import { organization } from "~neon/schema/auth"

import type { SiteContent, SiteDesign } from "./sites-site-model"

export const site = pgTable(
  "site",
  {
    id: text("id").primaryKey(),
    /** The space (tenant) that owns it. */
    spaceId: text("space_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    /** The subdomain: <slug>.<domain>. Unique across the platform. */
    slug: text("slug").notNull().unique(),
    /** "links" (link-in-bio) | "vcard" (business card) | "profile". */
    type: text("type").notNull(),
    /** SiteContent (../site.ts). */
    content: jsonb("content").$type<SiteContent>().notNull(),
    /** SiteDesign: theme, accent, font. */
    design: jsonb("design").$type<SiteDesign>().notNull(),
    published: boolean("published").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (t) => [index("site_space_id_idx").on(t.spaceId)]
)
