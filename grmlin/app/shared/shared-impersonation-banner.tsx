import { EyeIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "~ui/primitives/button"
import { authClient } from "~/features/auth/auth-client"

/** Shown while a platform admin is "logged in as" someone, from Studio. */
export function ImpersonationBanner({ name }: { name: string }) {
  const [busy, setBusy] = useState(false)
  return (
    // Floating pill: stays out of the app shell's layout (its sidebar is fixed).
    <div className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-3 rounded-full bg-warning py-1.5 pr-1.5 pl-4 text-sm text-warning-foreground shadow-lg">
      <EyeIcon className="size-4" />
      <span>
        You're viewing as <strong>{name}</strong> (from Studio).
      </span>
      <Button
        size="sm"
        variant="outline"
        className="h-7 border-warning-foreground/30 bg-transparent hover:bg-warning-foreground/10"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          await authClient().admin.stopImpersonating()
          window.location.assign("/studio/users")
        }}
      >
        Stop
      </Button>
    </div>
  )
}
