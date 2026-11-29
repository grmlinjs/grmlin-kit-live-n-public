// ============================================================
// Live env for the dev server (no restarts)
// ============================================================
// Vite's own .env loading is off (vite.config.ts → envDir: false), because it
// restarts the dev server on every change. Instead the Grmlin plugin applies
// .env + .env.local to process.env itself, re-applies on change, and bumps a
// version number that server code (env(), auth(), db()) checks to refresh.
// Precedence: real environment > .env.local > .env.
//
// A build reads .env + .env.production instead (buildEnvFiles), never your
// dev .env.local: a build made on your machine must not ship dev settings.
// ============================================================

import { join } from "node:path"

import { readEnvFile } from "./studio/env-file.ts"

declare global {
  var __GRMLIN_ENV_VERSION__: number | undefined
  var __GRMLIN_ENV_FROM_FILES__: Set<string> | undefined
  /** Keys that were set before any file was read (the real environment). */
  var __GRMLIN_ENV_REAL__: Set<string> | undefined
}

// Snapshot the real environment as early as possible (this module is imported
// while Vite loads its config, before any plugin reads a file).
globalThis.__GRMLIN_ENV_REAL__ ??= new Set(Object.keys(process.env))

/** The dev server's env files (later files win). */
export const envFiles = (root: string) => [
  join(root, ".env"),
  join(root, ".env.local"),
]

/** A build's env files: production settings, never the dev .env.local. */
export const buildEnvFiles = (root: string) => [
  join(root, ".env"),
  join(root, ".env.production"),
]

/** Values from env files (later files win). Missing files are skipped. */
export function readEnvFiles(
  root: string,
  files = envFiles(root)
): Record<string, string> {
  return Object.assign({}, ...files.map(readEnvFile))
}

/** Apply env files to process.env; returns true when something changed. */
export function syncEnvFiles(root: string): boolean {
  const fromFiles = readEnvFiles(root)
  const previous = (globalThis.__GRMLIN_ENV_FROM_FILES__ ??= new Set<string>())
  const firstSync = globalThis.__GRMLIN_ENV_VERSION__ === undefined
  // Whatever is in process.env before the first sync is the real environment
  // (shell, CI, `APP_URL=… bun run dev`): files never override it.
  const real = (globalThis.__GRMLIN_ENV_REAL__ ??= new Set(
    Object.keys(process.env)
  ))
  let changed = false

  for (const [key, value] of Object.entries(fromFiles)) {
    if (real.has(key)) continue
    if (process.env[key] !== value) {
      process.env[key] = value
      changed = true
    }
    previous.add(key)
  }
  for (const key of [...previous]) {
    if (!(key in fromFiles)) {
      delete process.env[key]
      previous.delete(key)
      changed = true
    }
  }
  if (firstSync || changed)
    globalThis.__GRMLIN_ENV_VERSION__ =
      (globalThis.__GRMLIN_ENV_VERSION__ ?? 0) + 1
  return changed
}

/** Changes whenever the dev env changed; server singletons compare against it. */
export const envVersion = () => globalThis.__GRMLIN_ENV_VERSION__ ?? 0
