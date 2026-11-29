// ============================================================
// Layout helpers for SharedFullscreenDialog / SharedFullscreenDialogLarge
// ============================================================
// They encode the rules in SHARED-FULLSCREEN-DIALOG.md so call sites don't
// re-type them (and drift):
//   SharedDialogBody     — call-site scroll wrapper + content width (the common case)
//   SharedDialogForm     — sticky-footer form: owns its scroll, footer pinned
//   SharedDialogHeading  — title + description at the top of the content
//   SharedConfirmBody    — a confirm prompt (top-aligned like every other dialog)
// ============================================================

import { Button } from "@/registry/components/ui/button"
import { cn } from "@/lib/utils"

const WIDTH = {
  standard: "max-w-md",
  help: "max-w-2xl",
  large: "max-w-5xl",
} as const

type Width = keyof typeof WIDTH

/** Scroll wrapper (h-full overflow-y-auto styled-scroll pb-32) + padded, centred content. */
export function SharedDialogBody({
  width = "standard",
  className,
  children,
}: {
  width?: Width
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className="styled-scroll h-full overflow-y-auto pb-32">
      <div
        className={cn(
          "mx-auto flex w-full flex-col gap-6 px-4 py-6 sm:px-6",
          WIDTH[width],
          className
        )}
      >
        {children}
      </div>
    </div>
  )
}

export function SharedDialogHeading({
  title,
  description,
  children,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-lg font-medium">{title}</h2>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {children}
    </div>
  )
}

/**
 * Sticky-footer form — the one documented case where the content owns its scroll.
 * Fields scroll; the action bar stays pinned. The footer reserves room on the
 * right (pe-16) so the fixed mini close button never covers the submit button.
 */
export function SharedDialogForm({
  id,
  onSubmit,
  width = "standard",
  footer,
  children,
}: {
  id?: string
  onSubmit: React.FormEventHandler<HTMLFormElement>
  width?: Width
  footer: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <form id={id} onSubmit={onSubmit} className="flex h-full flex-col">
      <div className="styled-scroll min-h-0 flex-1 overflow-y-auto">
        <div
          className={cn(
            "mx-auto flex w-full flex-col gap-6 px-4 py-6 sm:px-6",
            WIDTH[width]
          )}
        >
          {children}
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 border-t bg-muted/50 px-6 py-3 pe-16">
        {footer}
      </div>
    </form>
  )
}

/** Confirm prompt body: heading, optional extra content, Cancel + Confirm. */
export function SharedConfirmBody({
  title,
  description,
  children,
  confirmText = "Continue",
  cancelText = "Cancel",
  destructive,
  disabled,
  onConfirm,
  onCancel,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
  confirmText?: React.ReactNode
  cancelText?: React.ReactNode
  destructive?: boolean
  disabled?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <SharedDialogBody>
      <SharedDialogHeading title={title} description={description} />
      {children}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          {cancelText}
        </Button>
        <Button
          variant={destructive ? "destructive" : "default"}
          onClick={onConfirm}
          disabled={disabled}
        >
          {confirmText}
        </Button>
      </div>
    </SharedDialogBody>
  )
}
