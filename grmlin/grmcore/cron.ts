// ============================================================
// Cron expressions: parse, match, next run (no dependencies)
// ============================================================
// Standard 5 fields, always UTC (the same as Netlify and Cloudflare):
//   minute hour day-of-month month day-of-week
// Supports `*`, numbers, ranges `1-5`, lists `1,15`, steps `*/10` `0-30/5`,
// and day-of-week 0-7 (0 and 7 are Sunday). Also @hourly @daily @weekly
// @monthly @yearly. Names (MON, JAN) are not supported: use numbers.
// Used by the Node server's scheduler, the build check and Studio → Cron.
// ============================================================

const RANGES = [
  [0, 59], // minute
  [0, 23], // hour
  [1, 31], // day of month
  [1, 12], // month
  [0, 7], // day of week
] as const

const ALIASES: Record<string, string> = {
  "@hourly": "0 * * * *",
  "@daily": "0 0 * * *",
  "@midnight": "0 0 * * *",
  "@weekly": "0 0 * * 0",
  "@monthly": "0 0 1 * *",
  "@yearly": "0 0 1 1 *",
  "@annually": "0 0 1 1 *",
}

export type CronSchedule = {
  fields: Set<number>[]
  /** Day-of-month and day-of-week both restricted → either may match (cron rule). */
  dayOr: boolean
}

function parseField(field: string, [min, max]: readonly [number, number]) {
  const values = new Set<number>()
  for (const part of field.split(",")) {
    const [range, stepRaw] = part.split("/")
    const step = stepRaw === undefined ? 1 : Number(stepRaw)
    if (!Number.isInteger(step) || step < 1)
      throw new Error(`bad step "${part}"`)
    let lo: number
    let hi: number
    if (range === "*") {
      lo = min
      hi = max
    } else if (range!.includes("-")) {
      ;[lo, hi] = range!.split("-").map(Number) as [number, number]
    } else {
      lo = Number(range)
      hi = stepRaw === undefined ? lo : max
    }
    if (
      !Number.isInteger(lo) ||
      !Number.isInteger(hi) ||
      lo < min ||
      hi > max ||
      lo > hi
    )
      throw new Error(`"${part}" is outside ${min}-${max}`)
    for (let v = lo; v <= hi; v += step) values.add(v)
  }
  return values
}

/** Parse a cron expression; throws with a readable message when invalid. */
export function parseCron(expression: string): CronSchedule {
  const expr = ALIASES[expression.trim()] ?? expression.trim()
  const parts = expr.split(/\s+/)
  if (parts.length !== 5)
    throw new Error(
      `"${expression}" needs 5 fields (minute hour day month weekday)`
    )
  const fields = parts.map((p, i) => parseField(p, RANGES[i]!))
  if (fields[4]!.has(7)) fields[4]!.add(0)
  return { fields, dayOr: parts[2] !== "*" && parts[4] !== "*" }
}

/** Returns an error message, or null when the expression is valid. */
export function cronError(expression: string): string | null {
  try {
    parseCron(expression)
    return null
  } catch (error) {
    return (error as Error).message
  }
}

/** Does the schedule fire at this minute (UTC)? */
export function cronMatches(schedule: CronSchedule, date: Date): boolean {
  const [minute, hour, dom, month, dow] = schedule.fields as [
    Set<number>,
    Set<number>,
    Set<number>,
    Set<number>,
    Set<number>,
  ]
  if (!minute.has(date.getUTCMinutes()) || !hour.has(date.getUTCHours()))
    return false
  if (!month.has(date.getUTCMonth() + 1)) return false
  const domOk = dom.has(date.getUTCDate())
  const dowOk = dow.has(date.getUTCDay())
  return schedule.dayOr ? domOk || dowOk : domOk && dowOk
}

/** Next time the schedule fires after `from` (searches up to ~1 year). */
export function nextRun(expression: string, from = new Date()): Date | null {
  const schedule = parseCron(expression)
  const t = new Date(from)
  t.setUTCSeconds(0, 0)
  for (let i = 0; i < 366 * 24 * 60; i++) {
    t.setUTCMinutes(t.getUTCMinutes() + 1)
    if (cronMatches(schedule, t)) return new Date(t)
  }
  return null
}
