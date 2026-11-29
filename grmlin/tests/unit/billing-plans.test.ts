import { describe, expect, it } from "vitest"

import { productEnvKey } from "~grmcore/server/billing/plans.server"

describe("billing env keys", () => {
  it("follows the naming convention", () => {
    expect(productEnvKey("polar", "pro", "monthly")).toBe(
      "POLAR_PRODUCT_PRO_MONTHLY"
    )
    expect(productEnvKey("stripe", "team-plus", "yearly")).toBe(
      "STRIPE_PRICE_TEAM_PLUS_YEARLY"
    )
  })
})
