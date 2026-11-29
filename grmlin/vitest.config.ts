// Unit tests (bun run test). Separate from vite.config.ts on purpose: no React
// Router / MDX plugins, just the tsconfig path aliases. Browser smoke tests
// live in tests/e2e (bun run test:e2e).
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    // Never touch a real database or service from unit tests.
    env: { DATABASE_URL: "", SENTRY_DSN: "", CRON_SECRET: "" },
  },
})
