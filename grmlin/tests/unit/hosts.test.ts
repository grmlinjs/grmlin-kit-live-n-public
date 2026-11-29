import { describe, expect, it } from "vitest"

import {
  subdomainFromHost as siteSlugFromHost,
  subdomainProblem as slugProblem,
} from "~grmcore/hosts"

describe("siteSlugFromHost", () => {
  it("reads the subdomain of the root domain", () => {
    expect(siteSlugFromHost("jane.acme.com", "acme.com")).toBe("jane")
    expect(siteSlugFromHost("Jane.Acme.com.", "acme.com")).toBe("jane")
  })

  it("supports *.localhost in development", () => {
    expect(siteSlugFromHost("jane.localhost:5173", "acme.com")).toBe("jane")
  })

  it("ignores the app itself, nested and reserved hosts", () => {
    expect(siteSlugFromHost("acme.com", "acme.com")).toBeNull()
    expect(siteSlugFromHost("localhost:5173", "acme.com")).toBeNull()
    expect(siteSlugFromHost("www.acme.com", "acme.com")).toBeNull()
    expect(siteSlugFromHost("a.b.acme.com", "acme.com")).toBeNull()
    expect(siteSlugFromHost("jane.other.com", "acme.com")).toBeNull()
    expect(siteSlugFromHost(null, "acme.com")).toBeNull()
  })
})

describe("slugProblem", () => {
  it("accepts good slugs", () => {
    expect(slugProblem("jane-doe")).toBeNull()
    expect(slugProblem("a1b")).toBeNull()
  })

  it("rejects bad or reserved slugs", () => {
    expect(slugProblem("ab")).not.toBeNull()
    expect(slugProblem("-jane")).not.toBeNull()
    expect(slugProblem("Jane")).not.toBeNull()
    expect(slugProblem("www")).toBe("That name is reserved")
  })
})
