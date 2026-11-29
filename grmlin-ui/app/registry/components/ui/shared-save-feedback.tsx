// ============================================================
// SharedSaveFeedback: one clear answer to "did that save?"
// ============================================================
// A save is the moment people most need to know what happened. A small toast in a
// corner is easy to miss; a field that silently didn't save is how people lose
// work. So a save shows a short full-page flash, then one of three answers:
//
//   saved    green tick, closes by itself (about a second)
//   warning  amber: it saved, but something needs attention ("the email wasn't
//            sent"). Closes by itself after a few seconds.
//   failed   red cross: it did NOT save. Stays until the person closes it, says
//            why, and offers Try again (the same save, once more).
//
//   <SaveFeedbackProvider> wraps the app once (app/root.tsx).
//   For saves that aren't one function (a React Router form action), drive it by
//   hand with useSaveFlash(): saving() / saved() / warning(msg) / failed(msg).
//
//   const save = useSaveFeedback()
//   await save(() => api.updateProfile(form))                  // saved / failed
//   await save(async () => {                                     // saved / warning
//     const r = await api.invite(email)
//     return r.emailSent ? undefined : { warning: "Invite created, but the email wasn't sent." }
//   })
//
// Returns true when it saved (with or without a warning), false when it failed,
// so the caller can close a form or keep it open.
//
// It is a status flash, not a dialog: the person can't do anything during the
// save, so there is nothing to choose. Only the failed state takes focus (on
// Try again), because that is the one state that needs an answer.
// ============================================================

import { cn } from "@/lib/utils"
import { CheckIcon, TriangleAlertIcon, XIcon } from "lucide-react"
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { Button } from "@/registry/components/ui/button"
import { t } from "@/registry/lib/i18n"
import { Spinner } from "@/registry/components/ui/spinner"

/** What a save function may return: nothing (saved), or a warning to show. */
export type SaveResult = void | undefined | { warning: string }
export type SaveFn = () => Promise<SaveResult> | SaveResult

type State =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; message: string }
  | { kind: "warning"; message: string }
  | { kind: "failed"; message: string }

const SAVED_MS = 1100
const WARNING_MS = 3200

type Run = (fn: SaveFn, opts?: { saved?: string }) => Promise<boolean>
/** Drive the flash by hand, for saves that aren't one function (a form action). */
export type SaveFlash = {
  saving: () => void
  saved: (message?: string) => void
  warning: (message: string) => void
  failed: (message: string) => void
  close: () => void
}

const SaveContext = createContext<{ run: Run; flash: SaveFlash } | null>(null)

/** A readable reason from whatever was thrown. */
const reasonOf = (error: unknown) =>
  error instanceof Error && error.message ? error.message : "Something went wrong."

export function SaveFeedbackProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ kind: "idle" })
  const last = useRef<{ fn: SaveFn; saved?: string } | null>(null)
  const timer = useRef<number | null>(null)
  const retryRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const clearTimer = () => {
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = null
  }
  const close = useCallback(() => {
    clearTimer()
    setState({ kind: "idle" })
  }, [])

  const run = useCallback(async (fn: SaveFn, opts?: { saved?: string }) => {
    clearTimer()
    last.current = { fn, saved: opts?.saved }
    setState({ kind: "saving" })
    try {
      const result = await fn()
      if (result && "warning" in result) {
        setState({ kind: "warning", message: result.warning })
        timer.current = window.setTimeout(() => setState({ kind: "idle" }), WARNING_MS)
      } else {
        setState({ kind: "saved", message: opts?.saved ?? t("save.saved") })
        timer.current = window.setTimeout(() => setState({ kind: "idle" }), SAVED_MS)
      }
      return true
    } catch (error) {
      setState({ kind: "failed", message: reasonOf(error) })
      return false
    }
  }, [])

  // The failed state needs an answer: focus Try again, and Escape closes it.
  useEffect(() => {
    if (state.kind !== "failed") return
    ;(retryRef.current ?? closeRef.current)?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [state.kind, close])

  useEffect(() => clearTimer, [])

  // Manual control: no function to re-run, so the failed state offers Close only.
  const flash = useRef<SaveFlash>({
    saving: () => {
      clearTimer()
      last.current = null
      setState({ kind: "saving" })
    },
    saved: (message) => {
      clearTimer()
      setState({ kind: "saved", message: message ?? t("save.saved") })
      timer.current = window.setTimeout(() => setState({ kind: "idle" }), SAVED_MS)
    },
    warning: (message) => {
      clearTimer()
      setState({ kind: "warning", message })
      timer.current = window.setTimeout(() => setState({ kind: "idle" }), WARNING_MS)
    },
    failed: (message) => {
      clearTimer()
      setState({ kind: "failed", message })
    },
    close: () => {
      clearTimer()
      setState({ kind: "idle" })
    },
  }).current

  return (
    <SaveContext.Provider value={{ run, flash }}>
      {children}
      {state.kind !== "idle" && (
        <div
          data-slot="shared-save-feedback"
          data-state={state.kind}
          className="fixed inset-0 z-[100] grid place-items-center bg-background/70 p-6 backdrop-blur-[2px] animate-in fade-in-0 duration-150"
          role={state.kind === "failed" ? "alertdialog" : "status"}
          aria-live={state.kind === "failed" ? "assertive" : "polite"}
          aria-label={
            state.kind === "saving"
              ? t("save.saving")
              : state.kind === "failed"
                ? t("save.failed")
                : state.kind === "warning"
                  ? t("save.warning")
                  : t("save.saved")
          }
        >
          <div className="flex max-w-sm flex-col items-center gap-3 text-center animate-in zoom-in-95 duration-150">
            <span
              className={cn(
                "flex size-16 items-center justify-center rounded-full shadow-lg",
                state.kind === "saving" && "bg-card text-muted-foreground",
                state.kind === "saved" && "bg-primary text-primary-foreground",
                state.kind === "warning" && "bg-warning text-warning-foreground",
                state.kind === "failed" && "bg-destructive text-destructive-foreground"
              )}
              aria-hidden="true"
            >
              {state.kind === "saving" && (
                <Spinner className="size-7" role="presentation" aria-hidden="true" />
              )}
              {state.kind === "saved" && <CheckIcon className="size-8" strokeWidth={3} />}
              {state.kind === "warning" && <TriangleAlertIcon className="size-7" />}
              {state.kind === "failed" && <XIcon className="size-8" strokeWidth={3} />}
            </span>
            <p className="text-base font-medium">
              {state.kind === "saving"
                ? t("save.saving")
                : state.kind === "failed"
                  ? t("save.failed")
                  : state.kind === "warning"
                    ? t("save.warning")
                    : state.message}
            </p>
            {(state.kind === "warning" || state.kind === "failed") && (
              <p className="text-base break-words text-muted-foreground">{state.message}</p>
            )}
            {state.kind === "failed" && (
              <div className="flex gap-2 pt-1">
                <Button ref={closeRef} variant="outline" onClick={close}>
                  {t("save.dismiss")}
                </Button>
                {last.current && (
                  <Button
                    ref={retryRef}
                    onClick={() => last.current && void run(last.current.fn, { saved: last.current.saved })}
                  >
                    {t("save.tryAgain")}
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </SaveContext.Provider>
  )
}

/** Run a save with the full-page flash and its answer. See the file header. */
export function useSaveFeedback(): Run {
  const ctx = useContext(SaveContext)
  if (!ctx) throw new Error("useSaveFeedback must be used inside <SaveFeedbackProvider>")
  return ctx.run
}

/** Show the flash's states yourself (e.g. around a form action). */
export function useSaveFlash(): SaveFlash {
  const ctx = useContext(SaveContext)
  if (!ctx) throw new Error("useSaveFlash must be used inside <SaveFeedbackProvider>")
  return ctx.flash
}
