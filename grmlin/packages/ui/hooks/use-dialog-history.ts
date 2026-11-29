// ============================================================
// Dialog ↔ history integration
// ============================================================
// Opening a dialog pushes a same-URL history entry, so the Android / iOS back
// gesture closes the dialog instead of leaving the page. Closing the dialog any
// other way (close badge, overlay, Esc) pops that entry again so history stays
// clean.
//
// Rules the shell relies on:
//  - Close requests go through dialogHistoryClose(), which refuses while
//    `closeLocked` is set BEFORE anything touches history.
//  - A back press while locked re-pushes the entry, so the guard is not spent.
//  - If something replaced our entry while the dialog was open (e.g. a link
//    inside it navigated with `replace`), closing does not call history.back().
//  - To go to another page from inside a dialog, use leaveDialog(): closing
//    while that navigation is still loading would pop the entry and undo it.
// ============================================================

import { useEffect, useRef } from "react"

const stateKey = (key: string) => `__dialog_${key}`

const isTopEntry = (key: string) =>
  typeof window !== "undefined" &&
  window.history.state?.[stateKey(key)] === true

const pushEntry = (key: string) =>
  window.history.pushState(
    { ...window.history.state, [stateKey(key)]: true },
    ""
  )

export function useDialogHistory(
  open: boolean,
  onOpenChange: (open: boolean) => void,
  key: string,
  closeLocked = false
) {
  const onOpenChangeRef = useRef(onOpenChange)
  const lockedRef = useRef(closeLocked)
  const wasOpen = useRef(false)

  useEffect(() => {
    onOpenChangeRef.current = onOpenChange
    lockedRef.current = closeLocked
  })

  // Push on open; pop our own entry on close. Tracked by transition (not effect
  // cleanup) so StrictMode's mount/unmount/mount doesn't fire a stray back().
  useEffect(() => {
    if (open) {
      if (!isTopEntry(key)) pushEntry(key)
      wasOpen.current = true
    } else if (wasOpen.current) {
      wasOpen.current = false
      if (isTopEntry(key)) window.history.back()
    }
  }, [open, key])

  useEffect(() => {
    if (!open) return
    const onPopState = () => {
      if (lockedRef.current) {
        pushEntry(key)
        return
      }
      onOpenChangeRef.current(false)
    }
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [open, key])
}

/** Route every open/close request from the dialog UI through this. */
export function dialogHistoryClose(
  next: boolean,
  onOpenChange: (open: boolean) => void,
  _key: string,
  closeLocked = false
) {
  if (!next && closeLocked) return
  onOpenChange(next)
}

/**
 * Go to another page from inside a dialog, in a safe order: close it, let
 * its history entry pop, then navigate. Navigating first races the close:
 * the dialog's back() lands while the new page is still loading and
 * cancels it (you end up where you started).
 *   leaveDialog("jump", () => setOpen(false), () => navigate(href))
 */
export function leaveDialog(key: string, close: () => void, go: () => void) {
  if (!isTopEntry(key)) {
    close()
    go()
    return
  }
  window.addEventListener("popstate", () => go(), { once: true })
  close()
}
