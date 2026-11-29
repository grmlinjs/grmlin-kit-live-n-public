import { cn } from "~ui/lib/utils"

export function StatusDot({ ok, warn }: { ok: boolean; warn?: boolean }) {
  return (
    <span
      className={cn(
        "inline-block size-2 rounded-full",
        ok ? "bg-success" : warn ? "bg-warning" : "bg-destructive"
      )}
      aria-label={ok ? "OK" : warn ? "Warning" : "Missing"}
    />
  )
}
