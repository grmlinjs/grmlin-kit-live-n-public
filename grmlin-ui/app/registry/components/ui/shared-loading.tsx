// ============================================================
// SharedLoading: THE one loading state (AGENTS.md rule 28)
// ============================================================
// Every surface that waits on the network renders this: never a bare "Loading…",
// never a blank panel, never a lone spinner. A screen that goes blank while it
// waits reads as broken, and the user's next move is to reload, which restarts
// the very request they were waiting on. Inside a control (a button, a picker),
// use the bare `Spinner` instead.
//
//   <SharedLoading />                        a panel or section
//   <SharedLoading fullPage />               a whole page (route HydrateFallback)
//   <SharedLoading label="Loading invoices" onRetry={reload} reportHref="/support" />
//
// ── Three states, each honest about what we actually know ───
//   offline  navigator.onLine === false: the one connectivity claim we can make
//            with certainty (true only means "a network interface exists").
//   waiting  0–12s. "Waiting on the internet…": usually true, and actionable.
//   stuck    12s+. We stop diagnosing. A read that hasn't landed in 12 seconds is
//            as likely our bug as their connection, so we show a ticking counter
//            (proof the screen isn't frozen) and offer Try again / Report.
//
// ⚠ Never add a ping to decide "their internet" vs "our bug": a request to another
// host tests a different name, route and region than the one that is hanging, so a
// healthy ping proves nothing about the request we are waiting on.
//
// It's only ever mounted while something loads, so one interval from mount gives
// both the threshold and the counter, and there's no `loading` prop to flip.
// The counter appears only after the threshold: a stopwatch on every 300ms load
// makes a fast app look monitored.
// ============================================================

import { cn } from "@/lib/utils"
import { TriangleAlert, WifiOff } from "lucide-react"
import { useEffect, useState } from "react"

import { Button, buttonVariants } from "@/registry/components/ui/button"
import { t } from "@/registry/lib/i18n"
import { Spinner } from "@/registry/components/ui/spinner"

const STUCK_AFTER_SECONDS = 12

const isOffline = () =>
  typeof navigator !== "undefined" && navigator.onLine === false

export function SharedLoading({
  label,
  onRetry,
  reportHref,
  fullPage,
  className,
}: {
  /** What is loading, when "Loading…" is too vague. */
  label?: string
  /** Re-run the read. Cheaper than a bug report, and it fixes most hangs. */
  onRetry?: () => void
  /** Where "Report a problem" goes (your support page). Omit to hide it. */
  reportHref?: string
  /** Fill the screen (a whole page waiting, e.g. a route's HydrateFallback). */
  fullPage?: boolean
  className?: string
}) {
  const [offline, setOffline] = useState(isOffline)
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const goOnline = () => setOffline(false)
    const goOffline = () => setOffline(true)
    window.addEventListener("online", goOnline)
    window.addEventListener("offline", goOffline)
    return () => {
      window.removeEventListener("online", goOnline)
      window.removeEventListener("offline", goOffline)
    }
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [])

  // role="status" + polite: announced to screen readers without interrupting.
  const shell = cn(
    "flex flex-col items-center justify-center gap-2 p-6 text-center",
    fullPage && "min-h-svh",
    className
  )

  if (offline) {
    return (
      <div data-slot="shared-loading" className={shell} role="status" aria-live="polite">
        <WifiOff className="size-5 text-muted-foreground" aria-hidden="true" />
        <div>
          <p className="text-sm font-medium">{t("loading.offlineTitle")}</p>
          <p className="text-xs text-muted-foreground">{t("loading.offlineBody")}</p>
        </div>
      </div>
    )
  }

  if (seconds >= STUCK_AFTER_SECONDS) {
    return (
      <div data-slot="shared-loading" className={shell} role="status" aria-live="polite">
        <TriangleAlert className="size-5 text-muted-foreground" aria-hidden="true" />
        <div>
          <p className="text-sm font-medium">{t("loading.stuckTitle", { seconds })}</p>
          <p className="text-xs text-muted-foreground">{t("loading.stuckBody")}</p>
        </div>
        {(onRetry || reportHref) && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {onRetry && (
              <Button size="sm" variant="outline" onClick={onRetry}>
                {t("loading.tryAgain")}
              </Button>
            )}
            {/* A real link in a new tab keeps this screen alive behind the report,
                and ?from= says which screen hung. */}
            {reportHref && (
              <a
                href={`${reportHref}${reportHref.includes("?") ? "&" : "?"}from=${encodeURIComponent(typeof location === "undefined" ? "" : location.pathname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {t("loading.report")}
              </a>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div data-slot="shared-loading" className={shell} role="status" aria-live="polite">
      {/* aria-hidden: this div is the status region already; two nested status
          roles get read twice. */}
      <Spinner className="size-5 text-muted-foreground" role="presentation" aria-hidden="true" />
      <div>
        <p className="text-sm font-medium">{label ?? t("common.loading")}</p>
        <p className="text-xs text-muted-foreground">{t("loading.waiting")}</p>
      </div>
    </div>
  )
}
