// ============================================================
// Shared Fullscreen Dialog (Large) — wide variant
// ============================================================
// Same shell as SharedFullscreenDialog, but a bigger desktop footprint
// (~1152px wide, 88dvh tall) for flows that genuinely need the room:
// multi-column forms, a table inside the dialog, side-by-side detail.
//
// Below desktop it is identical to the standard dialog (full-screen).
// If a single column of fields fits comfortably, use the standard one — the
// wide box only earns its keep when the content is actually wide.
//
// All chrome, back-button and scrolling rules are shared. See
// SHARED-FULLSCREEN-DIALOG.md.
// ============================================================

import {
  FullscreenDialogBase,
  type FullscreenDialogBaseProps,
} from "@/registry/components/ui/shared-fullscreen-dialog"

export type SharedFullscreenDialogLargeProps = FullscreenDialogBaseProps

export function SharedFullscreenDialogLarge(
  props: SharedFullscreenDialogLargeProps
) {
  return <FullscreenDialogBase size="large" {...props} />
}
