// A button that uploads one file and hands back its public URL.
// Renders nothing while storage isn't configured (STORAGE_* env).
import { LoaderCircleIcon, UploadIcon } from "lucide-react"
import { useRef, useState } from "react"
import { toast } from "sonner"

import { Button } from "~ui/primitives/button"
import {
  UPLOAD_ACCEPT,
  uploadFile,
  uploadsEnabled,
  type UploadPurpose,
} from "../uploads-file-api"

export function UploadButton({
  space,
  purpose = "image",
  onUploaded,
  label = "Upload",
  maxPx,
}: {
  /** The space (slug) the file belongs to. */
  space: string
  purpose?: UploadPurpose
  onUploaded: (url: string) => void
  label?: string
  /** Images are shrunk so their longest side is at most this (default 1600px). */
  maxPx?: number
}) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  if (!uploadsEnabled()) return null

  return (
    <>
      <input
        ref={input}
        type="file"
        accept={UPLOAD_ACCEPT[purpose].accept}
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ""
          if (!file) return
          setBusy(true)
          try {
            onUploaded(await uploadFile(space, file, purpose, maxPx))
          } catch (error) {
            toast.error((error as Error).message)
          } finally {
            setBusy(false)
          }
        }}
      />
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={() => input.current?.click()}
      >
        {busy ? <LoaderCircleIcon className="animate-spin" /> : <UploadIcon />}
        {label}
      </Button>
    </>
  )
}
