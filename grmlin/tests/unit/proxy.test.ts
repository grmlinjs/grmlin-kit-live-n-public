import { describe, expect, it } from "vitest"

import { proxyRules, proxySitemaps } from "~grmcore/proxy"

const SITE = "https://other.netlify.app"

describe("proxyRules (PROXY_SITE + PROXY_PATHS → _redirects)", () => {
  it("nothing set: no rules", () => {
    expect(proxyRules(undefined, undefined)).toEqual([])
    expect(proxyRules(SITE, " ")).toEqual([])
  })

  it("each path and everything under it goes to the other site", () => {
    expect(proxyRules(SITE + "/", "/free-starter-kits, react-native-starter-kits/")).toEqual([
      "/free-starter-kits  https://other.netlify.app/free-starter-kits  200!",
      "/free-starter-kits/*  https://other.netlify.app/free-starter-kits/:splat  200!",
      "/react-native-starter-kits  https://other.netlify.app/react-native-starter-kits  200!",
      "/react-native-starter-kits/*  https://other.netlify.app/react-native-starter-kits/:splat  200!",
    ])
  })

  it("never takes over the whole site, the API or the app's files", () => {
    for (const bad of ["/", "/api", "/api/x", "/assets", "/a/*", "/:x"])
      expect(() => proxyRules(SITE, bad)).toThrow()
  })

  it("the site must be a plain https address", () => {
    expect(() => proxyRules("http://other.netlify.app", "/x")).toThrow()
    expect(() => proxyRules("https://other.netlify.app/sub", "/x")).toThrow()
    expect(() => proxyRules(undefined, "/x")).toThrow()
  })
})

describe("proxySitemaps (PROXY_SITEMAPS → robots.txt)", () => {
  it("nothing set: none", () => {
    expect(proxySitemaps("https://grmlin.org", undefined)).toEqual([])
  })

  it("paths become addresses on your own domain", () => {
    expect(proxySitemaps("https://grmlin.org/", "free-starter-kits/sitemap.xml, /docs/sitemap.xml")).toEqual([
      "https://grmlin.org/free-starter-kits/sitemap.xml",
      "https://grmlin.org/docs/sitemap.xml",
    ])
  })

  it("refuses another domain: Google only trusts sitemaps on your own", () => {
    expect(() => proxySitemaps("https://grmlin.org", "https://other.netlify.app/sitemap.xml")).toThrow(/own domain/)
  })
})
