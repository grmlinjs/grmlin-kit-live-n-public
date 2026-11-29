// Read and edit .env.local without disturbing comments or other lines.
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { parseEnv } from "node:util"

export function readEnvFile(file: string): Record<string, string> {
  return existsSync(file)
    ? (parseEnv(readFileSync(file, "utf8")) as Record<string, string>)
    : {}
}

const quote = (value: string) =>
  /^[\w./:@+-]*$/.test(value) ? value : JSON.stringify(value)

/** Set (or with `null`, remove) one KEY in the file, keeping everything else as is. */
export function writeEnvVar(file: string, key: string, value: string | null) {
  const lines = existsSync(file) ? readFileSync(file, "utf8").split("\n") : []
  const at = lines.findIndex((l) =>
    new RegExp(`^\\s*(export\\s+)?${key}\\s*=`).test(l)
  )
  if (value === null) {
    if (at >= 0) lines.splice(at, 1)
  } else if (at >= 0) {
    lines[at] = `${key}=${quote(value)}`
  } else {
    if (lines.length && lines.at(-1) !== "") lines.push("")
    lines.splice(
      lines.at(-1) === "" ? lines.length - 1 : lines.length,
      0,
      `${key}=${quote(value)}`
    )
  }
  writeFileSync(file, lines.join("\n").replace(/\n*$/, "\n"))
}

export const mask = (value: string) =>
  value.length <= 8 ? "••••••" : `${value.slice(0, 4)}••••••${value.slice(-2)}`
