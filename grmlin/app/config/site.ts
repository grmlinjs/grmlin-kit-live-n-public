// Brand + contact details used across the website, emails and SEO.
// The product name comes from grmlin.config.ts (one place to rename the app).
import grmlinConfig from "~grmcore/current"

export const siteConfig = {
  name: grmlinConfig.name,
  tagline: "Full-stack starter",
  description:
    "The full-stack starter for one-person SaaS: website, docs and app on one domain.",
  email: "hello@grmlin.org",
  logo: {
    icon: "/logo.svg",
    light: "/logo-light.png",
    dark: "/logo-dark.png",
  },
  social: {
    github: "https://github.com/grmlinjs",
    x: "https://x.com/grmlinjs",
    youtube: "https://www.youtube.com/@grmlinjs",
    linkedin: "",
  },
  // Sister sites in the website's menu (grmlin.org's: its developer docs and
  // UI kits). Empty hides one; on your own site, set your own or leave all empty.
  projects: {
    docs: "https://docs.grmlin.org",
    ui: "https://ui.grmlin.org",
    reactNative: "https://react-native.grmlin.org",
    // Free starter kits, templates and UI kits: pages another site serves on
    // this domain (PROXY_SITE + PROXY_PATHS, docs.grmlin.org/deployment).
    freeKits: "/free-starter-kits",
  },
  // The website's pricing (Pricing on / and /pricing). true shows only free
  // plans, on every tab: grmlin.org's setting, because Grmlin itself is free and
  // open source. Set false to show your plans from grmlin.config.ts → billing.
  // The app's billing page always shows every plan.
  freePricingOnly: true,
} as const
