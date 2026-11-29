import { describe, expect, it } from "vitest"

import config from "~grmcore/current"
import { publicConfig } from "~grmcore/public-config"

describe("publicConfig", () => {
  it("keeps tools off until their id is set", () => {
    const pc = publicConfig(config, {})
    expect(pc.integrations).toEqual({
      formspree: undefined,
      whatsapp: undefined,
      tawk: undefined,
      umami: undefined,
      plausible: undefined,
      ga4: undefined,
      sentry: undefined,
    })
    expect(pc.auth.providers).toEqual([])
    expect(pc.billing.enabled).toBe(false)
  })

  it("turns tools on with their ids, and never leaks secrets", () => {
    const pc = publicConfig(config, {
      PUBLIC_WHATSAPP_NUMBER: "+55 (11) 9999-9999",
      PUBLIC_SENTRY_DSN: "https://k@o1.ingest.sentry.io/1",
      PUBLIC_SENTRY_TRACES_SAMPLE_RATE: "7",
      GITHUB_CLIENT_ID: "id",
      GITHUB_CLIENT_SECRET: "secret-value",
      POLAR_ACCESS_TOKEN: "polar-token",
    })
    expect(pc.integrations.whatsapp?.number).toBe("551199999999")
    expect(pc.integrations.sentry?.tracesSampleRate).toBe(1) // clamped
    expect(pc.auth.providers).toEqual(["github"])
    expect(pc.billing.enabled).toBe(config.billing.provider === "polar")
    const json = JSON.stringify(pc)
    expect(json).not.toContain("secret-value")
    expect(json).not.toContain("polar-token")
  })
})
