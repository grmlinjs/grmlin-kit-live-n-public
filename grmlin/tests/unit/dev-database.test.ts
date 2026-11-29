// The dev login and the demo seed never write into the live database: the
// guard compares the dev server's database with the one in .env.production,
// counting the pooled and the direct address of one database as the same.
import { describe, expect, it } from "vitest"

import { databaseIdentity } from "~grmcore/server/dev/seed.server"

const pooled =
  "postgresql://u:p@ep-fragrant-salad-bdmqwiq8-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require"
const direct =
  "postgresql://u:p@ep-fragrant-salad-bdmqwiq8.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require"
const devBranch =
  "postgresql://u:p@ep-plain-pine-bde2oial-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require"

describe("databaseIdentity", () => {
  it("sees the pooled and the direct address of one database as the same", () => {
    expect(databaseIdentity(pooled)).toBe(databaseIdentity(direct))
  })
  it("tells two branches apart, and two databases on one host", () => {
    expect(databaseIdentity(devBranch)).not.toBe(databaseIdentity(pooled))
    expect(databaseIdentity(pooled.replace("/neondb", "/other"))).not.toBe(
      databaseIdentity(pooled)
    )
  })
  it("gives nothing for a missing or broken URL", () => {
    expect(databaseIdentity(undefined)).toBe("")
    expect(databaseIdentity("not a url")).toBe("")
  })
})
