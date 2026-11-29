// ============================================================
// Shared Fullscreen Dialog — reusable dialog shell
// ============================================================
// A focused surface: full-screen on phone/tablet/laptop, a centered modal on
// desktop (>= 1024px). Consumer provides the trigger and the body; the shell
// owns the chrome (logo header, close affordances, overlay, animation, and
// Android/iOS back-button handling).
//
// Two sizes share this one implementation (FullscreenDialogBase):
//   - SharedFullscreenDialog       (this file)  — standard, ~843px, max-w-md content
//   - SharedFullscreenDialogLarge  (sibling file) — wide, ~1152px, multi-column ok
// See SHARED-FULLSCREEN-DIALOG.md.
// ============================================================

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { X } from "lucide-react"

import { useUiBrand } from "@/registry/components/ui/shared-brand-provider"
import { SharedMiniCloseButton } from "@/registry/components/ui/shared-mini-close-button"
import { Button } from "@/registry/components/ui/button"
import {
  dialogHistoryClose,
  useDialogHistory,
} from "@/registry/hooks/use-dialog-history"
import { cn } from "@/lib/utils"
import { t } from "@/registry/lib/i18n"

// The shell is built on Base UI directly. `@/registry/components/ui/dialog` is the Radix
// flavour (its Trigger has no `render` / `nativeButton`), so the four parts the
// shell needs are taken from the Base UI primitive here.
const Dialog = DialogPrimitive.Root
const DialogTrigger = DialogPrimitive.Trigger
const DialogPortal = DialogPrimitive.Portal

function DialogOverlay() {
  return (
    <DialogPrimitive.Backdrop className="fixed inset-0 isolate z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
  )
}

// ────────────────────────────────────────────────────────────
// Layout — pure CSS, no JS
// ────────────────────────────────────────────────────────────
//
// This used to be a `useDialogLayout()` hook: useState("desktop") + a resize
// listener that measured window.innerWidth into "phone" | "tablet" | "laptop" |
// "desktop". Replaced with media queries on 2026-07-27, because:
//
//   1. It started at "desktop". On a phone EVERY dialog painted the centered
//      desktop modal for one frame and then snapped to full-screen — 43 call
//      sites, and worst on the device we care most about.
//   2. Three of the four values were the same layout. Nothing distinguished
//      "tablet" from "laptop" at all, and "phone" differed only by not getting
//      the slide-up animation.
//   3. A resize listener + state per open dialog, to reproduce what one media
//      query does for free.
//
// So there are two layouts, split at `lg` (1024px) — the same breakpoint that
// swaps the mobile shell for the desktop one — plus a slide-up that starts at
// 480px. Correct on the first paint, including SSR.

// ────────────────────────────────────────────────────────────
// Shared base — both size variants render through this
// ────────────────────────────────────────────────────────────

export type DialogSize = "standard" | "large"

// The desktop modal box per size. Below lg both go full-screen, so size only
// changes the centered-modal footprint — hence every class here is lg-prefixed.
//
// EXPORTED so a dialog that needs this exact footprint without this shell's chrome
// can reuse the numbers instead of copying them. (The dispatch command palette is
// the first: same size, no logo, no header.) Tune 52.7rem here and every surface
// wearing it follows — which is the whole point of a shared footprint.
export const SIZE_CLASSES: Record<DialogSize, { popup: string; box: string }> =
  {
    standard: {
      popup: "lg:w-full lg:max-w-[52.7rem]",
      box: "lg:h-[80dvh] lg:max-w-[52.7rem] lg:rounded-lg",
    },
    large: {
      // Uses more of the surface for wide / multi-column flows, but never edge to
      // edge on a big monitor.
      popup: "lg:w-[94vw] lg:max-w-[72rem]",
      box: "lg:h-[88dvh] lg:max-w-[72rem] lg:rounded-lg",
    },
  }

export interface FullscreenDialogBaseProps {
  /** Controlled open state. */
  open: boolean
  /** Called when the dialog wants to open or close. */
  onOpenChange: (open: boolean) => void
  /** The trigger element that opens the dialog. */
  trigger: React.ReactNode
  /** Body content rendered inside the dialog shell. */
  children: React.ReactNode
  /** Key for the pushState history entry (must be unique per dialog). */
  historyKey?: string
  /** className for the trigger wrapper (use "hidden" for programmatic open). */
  triggerClassName?: string
  /** aria-label for the trigger. */
  triggerLabel?: string
  /** Extra header content, between the logo and the close badge. */
  headerContent?: React.ReactNode
  /**
   * Refuse to close — a save is in flight and abandoning it would orphan the write.
   *
   * ⚠ USE THIS RATHER THAN IGNORING `onOpenChange`. Declining the call in the caller
   * looks equivalent and is not: by then the shell has already unwound the dialog's
   * history entry, so the dialog stays open with its back-guard spent and the user's
   * next back press leaves the page. Passing the flag in lets the shell decline BEFORE
   * it touches history. See hooks/use-dialog-history.ts.
   *
   * The close badge goes inert while it is set, so the refusal is visible rather than a
   * button that appears to do nothing.
   */
  closeLocked?: boolean
}

// Soft destructive-tinted close badge — a clear "escape", theme-consistent
// (was hardcoded red in the source project).
// extend-touch-target: 28px badge → 44px hit area on touch. Its only neighbour is
// the (non-interactive) logo, so the extension has nothing to steal from.
const closeBadgeClass =
  "extend-touch-target flex size-7 cursor-pointer items-center justify-center rounded-full bg-destructive/10 text-destructive transition-colors hover:bg-destructive/20 active:bg-destructive/30"

export function FullscreenDialogBase({
  size,
  open,
  onOpenChange,
  trigger,
  children,
  historyKey = "fullscreenDialog",
  triggerClassName,
  triggerLabel,
  headerContent,
  closeLocked = false,
}: FullscreenDialogBaseProps & { size: DialogSize }) {
  const sz = SIZE_CLASSES[size]
  // The app's logo (<UiBrand> in app/root.tsx).
  const brand = useUiBrand()

  // The mobile back button closes the dialog instead of navigating away. Lives in
  // hooks/use-dialog-history.ts — it was written here and again in the dispatch
  // command palette, so it moved out to one place.
  useDialogHistory(open, onOpenChange, historyKey, closeLocked)
  const handleOpenChange = (next: boolean) =>
    dialogHistoryClose(next, onOpenChange, historyKey, closeLocked)

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <span
            role="button"
            className={triggerClassName}
            aria-label={triggerLabel}
          />
        }
        nativeButton={false}
      >
        {trigger}
      </DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Popup
          className={cn(
            "fixed z-50 outline-none data-open:animate-in data-open:duration-200 data-open:fade-in-0 data-closed:animate-out data-closed:duration-200 data-closed:fade-out-0",
            // Below lg: full-bleed.
            "inset-0",
            // 480px .. lg: slide up from the bottom edge. Phones below 480 fade only,
            // which is what the old "phone" branch did.
            "min-[480px]:max-lg:data-open:slide-in-from-bottom-4 min-[480px]:max-lg:data-closed:slide-out-to-bottom-4",
            // lg and up: a centered modal. inset-auto releases the inset-0 above,
            // or the translate would have nothing to centre.
            "lg:inset-auto lg:top-1/2 lg:left-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:data-open:zoom-in-95 lg:data-closed:zoom-out-95",
            sz.popup
          )}
        >
          {/* Safe padding is unconditional: below lg this box is inset-0, so its
              header would sit under the notch and its body under the home indicator.
              Every inset is 0px in a desktop browser, so it costs nothing there.
              px-safe carries no p-* on the same axis — that's the §4.2 trap. */}
          <div
            className={cn(
              "flex w-full flex-col overflow-hidden bg-card pt-safe px-safe pb-safe shadow-2xl",
              "h-full",
              sz.box
            )}
          >
            {/* Header — logo left, close affordances per breakpoint */}
            <div className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
              <div className="flex items-center gap-2">
                {brand}
                {/* lg and up: close badge sits by the logo. Both badges are always
                    rendered and swapped by media query — the old code mounted one or
                    the other from JS state, which is what caused the first-paint flip.
                    `hidden` beats closeBadgeClass's `flex` in cn(); `lg:flex` restores it. */}
                <DialogPrimitive.Close
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className={cn(closeBadgeClass, "hidden lg:flex")}
                      aria-label={t("common.close")}
                      disabled={closeLocked}
                    />
                  }
                >
                  <X className="size-4" />
                </DialogPrimitive.Close>
              </div>

              {headerContent && (
                <div className="min-w-0 flex-1">{headerContent}</div>
              )}

              <div className="ms-auto flex items-center gap-2">
                {/* Below lg: close badge far right */}
                <DialogPrimitive.Close
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className={cn(closeBadgeClass, "lg:hidden")}
                      aria-label={t("common.close")}
                      disabled={closeLocked}
                    />
                  }
                >
                  <X className="size-4" />
                </DialogPrimitive.Close>
              </div>
            </div>

            {/* Body — overflow-hidden on purpose; the CALL SITE owns scrolling.
                See SHARED-FULLSCREEN-DIALOG.md → Scrolling. */}
            <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
          </div>

          {/* Thumb-reach escape hatch, every breakpoint. */}
          {/* The thumb-reach escape hatch obeys the same lock. It routes through
              `handleOpenChange`, so it was already safe from the history bug — but a
              button that visibly does nothing still reads as broken. */}
          {!closeLocked && (
            <SharedMiniCloseButton onClick={() => handleOpenChange(false)} />
          )}
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  )
}

// ────────────────────────────────────────────────────────────
// Standard variant
// ────────────────────────────────────────────────────────────

export type SharedFullscreenDialogProps = FullscreenDialogBaseProps

/** Standard focused dialog (~843px desktop). Content should be `max-w-md`. */
export function SharedFullscreenDialog(props: SharedFullscreenDialogProps) {
  return <FullscreenDialogBase size="standard" {...props} />
}
