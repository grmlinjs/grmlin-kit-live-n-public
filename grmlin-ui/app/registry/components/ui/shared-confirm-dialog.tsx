// ============================================================
// Confirm dialog — app-wide, promise-based, on SharedFullscreenDialog
// ============================================================
//   const confirm = useConfirm()
//   if (await confirm({ title: "Delete page?", destructive: true })) { … }
// Replaces window.confirm(). Rendered once by <ConfirmProvider> (AppShell).
// ============================================================

import { createContext, useCallback, useContext, useRef, useState } from "react"

import { SharedConfirmBody } from "@/registry/components/ui/shared-dialog-layout"
import { SharedFullscreenDialog } from "@/registry/components/ui/shared-fullscreen-dialog"

export type ConfirmOptions = {
  title: React.ReactNode
  description?: React.ReactNode
  confirmText?: React.ReactNode
  cancelText?: React.ReactNode
  destructive?: boolean
}

const ConfirmContext = createContext<
  ((o: ConfirmOptions) => Promise<boolean>) | null
>(null)

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [opts, setOpts] = useState<ConfirmOptions | null>(null)
  const [open, setOpen] = useState(false)
  const resolver = useRef<((v: boolean) => void) | null>(null)

  const confirm = useCallback((o: ConfirmOptions) => {
    setOpts(o)
    setOpen(true)
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve
    })
  }, [])

  const settle = (value: boolean) => {
    resolver.current?.(value)
    resolver.current = null
    setOpen(false)
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <SharedFullscreenDialog
        open={open}
        onOpenChange={(next) => !next && settle(false)}
        trigger={<span />}
        triggerClassName="hidden"
        historyKey="confirmDialog"
      >
        {opts && (
          <SharedConfirmBody
            title={opts.title}
            description={opts.description}
            confirmText={
              opts.confirmText ?? (opts.destructive ? "Delete" : "Continue")
            }
            cancelText={opts.cancelText}
            destructive={opts.destructive}
            onConfirm={() => settle(true)}
            onCancel={() => settle(false)}
          />
        )}
      </SharedFullscreenDialog>
    </ConfirmContext.Provider>
  )
}

export function useConfirm() {
  const confirm = useContext(ConfirmContext)
  if (!confirm)
    throw new Error("useConfirm must be used inside <ConfirmProvider>")
  return confirm
}
