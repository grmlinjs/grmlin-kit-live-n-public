// Runs once before the browser tests. A fresh dev server discovers and
// pre-bundles dependencies on first visit, then reloads the page, which would
// break whichever test happens to run first. Visit the main pages once here.
// (Signed out, /space pages still load their code before redirecting to /login.)
import { chromium, type FullConfig } from "@playwright/test"

const PATHS = [
  "/",
  "/docs",
  "/login",
  "/studio/login",
  "/portal/grmlin/login",
  "/space",
  "/space/new",
  "/space/grmlin",
  "/space/grmlin/sites",
  "/space/grmlin/sites/x",
  "/space/grmlin/team",
  "/space/grmlin/billing",
  "/space/grmlin/settings",
  "/studio",
  "/studio/audit",
  "/studio/api-keys",
  "/studio/sites",
  "/studio/support",
  "/space/grmlin/support",
  "/account",
  "/account/security",
  "/login/two-factor",
  "/account/spaces",
]

export default async function warmUp(config: FullConfig) {
  const { baseURL, launchOptions } = config.projects[0]!.use
  const browser = await chromium.launch(launchOptions)
  const page = await browser.newPage({ baseURL })
  // Twice: the second pass runs on the already-optimised dependencies.
  for (let pass = 0; pass < 2; pass++)
    for (const path of PATHS)
      await page.goto(path, { waitUntil: "networkidle" }).catch(() => {})
  await browser.close()
}
