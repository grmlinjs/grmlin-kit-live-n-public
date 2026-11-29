import { X } from "lucide-react"

import { Button } from "@/registry/components/ui/button"
import { cn } from "@/lib/utils"
import { t } from "@/registry/lib/i18n"

interface SharedMiniCloseButtonProps {
  onClick: () => void
  className?: string
}

/**
 * Fixed-position thumb-reach close button, bottom-right, at every
 * breakpoint. Soft destructive-tinted badge matching the header close buttons
 * in shared-fullscreen-dialog.tsx (theme `--destructive`, not a solid fill).
 * Use in fullscreen dialogs/drawers that need a visible escape hatch.
 */
function SharedMiniCloseButton({
  onClick,
  className,
}: SharedMiniCloseButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onClick}
      aria-label={t("common.close")}
      // bottom-safe, not bottom-3: this is fixed to the VIEWPORT, so on a phone
      // bottom-3 puts it straight onto the home indicator / gesture bar — the
      // one strip the OS owns, and the exact place a swipe-up starts. The offset
      // reproduces the old 12px, so nothing changes on desktop (inset = 0px).
      style={{ "--safe-offset-bottom": "0.75rem" } as React.CSSProperties}
      className={cn(
        // extend-touch-target: 36px badge → 52px hit area on touch. It floats over
        // content with nothing beside it, so the extension can't steal from anything.
        "extend-touch-target fixed right-3 bottom-safe z-[60] flex size-9 items-center justify-center rounded-full bg-destructive/10 text-destructive shadow-lg transition-transform hover:bg-destructive/20 active:scale-90 active:bg-destructive/30",
        className
      )}
    >
      <X className="size-4" />
    </Button>
  )
}

export { SharedMiniCloseButton }
