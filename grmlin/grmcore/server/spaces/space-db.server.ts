// ============================================================
// spaceDb(space): queries that can only touch one space's rows
// ============================================================
// Every product table has a space_id column (docs.grmlin.org/modules §7). This adds
// `space_id = <this space>` to every query, and sets it on every insert, so
// forgetting the filter is hard:
//
//   export const GET = spaceHandler({}, async ({ db }) => json(await db.select(site)))
//
//   db.select(site, eq(site.published, true))   // + your own conditions
//   db.select(site, undefined, { orderBy: [site.createdAt], limit: 20 })
//   db.first(site, eq(site.id, id))             // one row or undefined
//   db.insert(site, { slug, type, … })          // space_id filled in
//   db.update(site, { published: true }, eq(site.id, id))
//   db.delete(site, eq(site.id, id))
//   db.where(site, …)                           // the condition, for joins/ordering
//
// Inside a spaceHandler you get it as `ctx.db`. Elsewhere: spaceDb(space).
// ============================================================
import { and, eq, type SQL } from "drizzle-orm"
import type { PgColumn, PgTable, PgUpdateSetSource } from "drizzle-orm/pg-core"

import { db as rootDb } from "~neon/db.server"

/** A table with a space_id column. */
export type SpaceTable = PgTable & { spaceId: PgColumn }

type Insert<T extends SpaceTable> = Omit<T["$inferInsert"], "spaceId">

/** A copy without spaceId: callers pass request bodies straight through. */
function withoutSpaceId<V extends object>(values: V): V {
  const { spaceId: _drop, ...rest } = values as V & { spaceId?: unknown }
  return rest as V
}

export function spaceDb(space: { id: string }) {
  const d = () => rootDb()
  /** `space_id = this space`, AND every condition given. */
  const where = <T extends SpaceTable>(
    table: T,
    ...conditions: (SQL | undefined)[]
  ) => and(eq(table.spaceId, space.id), ...conditions)!

  return {
    /** The space these queries are limited to. */
    spaceId: space.id,
    where,
    /** Rows of this space, optionally filtered, ordered and limited. */
    select: async <T extends SpaceTable>(
      table: T,
      condition?: SQL,
      options: { orderBy?: (PgColumn | SQL)[]; limit?: number } = {}
    ) => {
      let q = d()
        .select()
        .from(table as PgTable)
        .where(where(table, condition))
        .orderBy(...(options.orderBy ?? []))
        .$dynamic()
      if (options.limit !== undefined) q = q.limit(options.limit)
      return (await q) as T["$inferSelect"][]
    },
    /** One row of this space, or undefined. */
    first: async <T extends SpaceTable>(table: T, condition?: SQL) => {
      const [row] = await d()
        .select()
        .from(table as PgTable)
        .where(where(table, condition))
        .limit(1)
      return row as T["$inferSelect"] | undefined
    },
    /** Insert into this space; returns the new row. */
    insert: async <T extends SpaceTable>(table: T, values: Insert<T>) => {
      const [row] = await d()
        .insert(table)
        .values({ ...values, spaceId: space.id } as T["$inferInsert"])
        .returning()
      return row as T["$inferSelect"]
    },
    /** Update rows of this space; returns them. A row can't be moved to
     * another space: spaceId is not accepted (and dropped if it sneaks in). */
    update: async <T extends SpaceTable>(
      table: T,
      set: Omit<PgUpdateSetSource<T>, "spaceId">,
      condition?: SQL
    ) =>
      (await d()
        .update(table)
        .set(withoutSpaceId(set) as PgUpdateSetSource<T>)
        .where(where(table, condition))
        .returning()) as T["$inferSelect"][],
    /** Delete rows of this space; returns them. */
    delete: async <T extends SpaceTable>(table: T, condition?: SQL) =>
      (await d()
        .delete(table)
        .where(where(table, condition))
        .returning()) as T["$inferSelect"][],
  }
}

export type SpaceDb = ReturnType<typeof spaceDb>
