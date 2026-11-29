import { describe, expect, it } from "vitest"

import {
  effectivePlan,
  mayStartCheckout,
  meetsPlan,
} from "~/features/billing/billing-plans"
import type { BillingPlan } from "~grmcore/config"

const plans = ["free", "pro", "business"].map((id) => ({
  id,
  name: id,
  description: "",
  features: [],
})) as BillingPlan[]

describe("plans", () => {
  it("ranks by config order", () => {
    expect(meetsPlan("free", "pro", plans)).toBe(false)
    expect(meetsPlan("pro", "pro", plans)).toBe(true)
    expect(meetsPlan("business", "pro", plans)).toBe(true)
    expect(meetsPlan("pro", "business", plans)).toBe(false)
  })

  it("ranks a removed plan lowest, and throws on a typo'd min", () => {
    expect(meetsPlan("legacy", "free", plans)).toBe(true)
    expect(meetsPlan("legacy", "pro", plans)).toBe(false)
    expect(() => meetsPlan("pro", "prO", plans)).toThrow(/Unknown plan/)
  })

  it("only active or trialing subscriptions count", () => {
    expect(effectivePlan({ plan: "pro", status: "active" }, "free")).toBe("pro")
    expect(effectivePlan({ plan: "pro", status: "trialing" }, "free")).toBe(
      "pro"
    )
    expect(effectivePlan({ plan: "pro", status: "past_due" }, "free")).toBe(
      "free"
    )
    expect(effectivePlan({ plan: "pro", status: "canceled" }, "free")).toBe(
      "free"
    )
    expect(effectivePlan(null, "free")).toBe("free")
  })

  it("only starts a checkout without a live subscription", () => {
    expect(mayStartCheckout(null)).toBe(true)
    expect(mayStartCheckout({ status: "canceled" })).toBe(true)
    expect(mayStartCheckout({ status: "incomplete_expired" })).toBe(true)
    // Overdue or paused still bills at the provider: fix it in the portal.
    for (const status of ["active", "trialing", "past_due", "unpaid", "paused"])
      expect(mayStartCheckout({ status })).toBe(false)
  })
})
