// Shapes and rules shared by the browser and the server.
import { z } from "zod"

/** What Studio sees of one entry (never the token). */
export type Entry = {
  id: string
  email: string
  source: string | null
  createdAt: string
  confirmedAt: string | null
  invitedAt: string | null
}

export type Counts = {
  total: number
  confirmed: number
  /** Confirmed, and not emailed "we're open" yet. */
  waiting: number
}

/** How many "we're open" emails one click sends (a function's time limit is short). */
export const INVITE_BATCH = 20

/** ?ref=twitter → "twitter": letters, digits, - and _, up to 40. */
export const cleanSource = (ref: string | null | undefined) => {
  const s = (ref ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
  return s ? s.slice(0, 40) : null
}

export const joinSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Enter a valid email address").max(254)),
  source: z.string().max(80).optional(),
  /** A field people never see: bots fill it in. */
  website: z.string().optional(),
})

export const tokenSchema = z.object({ token: z.string().min(20).max(80) })

/**
 * One CSV cell, quoted. A value starting with = + - @ (or a tab or return)
 * gets a leading ' so a spreadsheet shows it instead of running it as a
 * formula: someone can type "=HYPERLINK(…)" as their email source.
 */
export const csvCell = (v: string | null) => {
  const s = (v ?? "").replace(/"/g, '""')
  return `"${/^[=+\-@\t\r]/.test(s) ? `'${s}` : s}"`
}
