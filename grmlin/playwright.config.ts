// Browser smoke tests (bun run test:e2e). They start their own dev server on
// :5190 (never your :5173) and use your dev database (.env.local): the dev
// personas are seeded on first use, nothing else is written.
//
// Browser: Playwright's Chromium (`bunx playwright install chromium`), or set
// CHROMIUM_PATH to a system Chromium/Chrome to skip the download.
import { defineConfig, devices } from "@playwright/test"

const PORT = 5190
const baseURL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/warm-up.ts",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    launchOptions: process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {},
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `bun run dev --port ${PORT} --strictPort`,
    // The app's auth checks the origin against APP_URL.
    env: { APP_URL: baseURL },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
