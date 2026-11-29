// Upload a file straight to the bucket: ask /api/spaces/<slug>/uploads for a signed URL,
// PUT the file there, get back its public URL. See grmcore/server/storage/.
// Mirrors UPLOAD_RULES in api/space/index.ts: change both together.
import { publicConfig } from "~/config/public"
import { api } from "~/lib/api"
import { spaceApi } from "~grmcore/modules/areas"

export type UploadPurpose = "image"

/** Mirrors server UPLOAD_RULES, so the browser can say no before uploading. */
export const UPLOAD_ACCEPT: Record<
  UploadPurpose,
  { accept: string; maxMb: number }
> = {
  image: {
    accept: "image/jpeg,image/png,image/webp,image/gif,image/avif",
    maxMb: 5,
  },
}

export const uploadsEnabled = () => publicConfig.uploads.enabled

/** Longest side, in pixels, an image is shrunk to before upload (unless the caller says). */
export const DEFAULT_MAX_PX = 1600

/**
 * Shrink a photo in the browser before it's uploaded: a 5 MB phone picture
 * becomes a ~200 KB WebP, so pages that show it stay light. GIFs (may be
 * animated) and AVIF (already small) are left alone, and so is anything the
 * resize wouldn't make smaller.
 */
export async function shrinkImage(file: File, maxPx = DEFAULT_MAX_PX) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    return file
  if (typeof createImageBitmap !== "function") return file
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    return file // let the server's checks speak
  }
  const scale = Math.min(1, maxPx / Math.max(bitmap.width, bitmap.height))
  if (scale === 1 && file.size < 500 * 1024) {
    bitmap.close()
    return file
  }
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.85)
  )
  // Browsers that can't write WebP hand back PNG; keep the original then.
  if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file
  return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", {
    type: "image/webp",
  })
}

/** Upload `file` into a space's storage; resolves to its public URL. */
export async function uploadFile(
  space: string,
  original: File,
  purpose: UploadPurpose = "image",
  /** Images: longest side in pixels (default 1600). A 96px avatar needs ~400. */
  maxPx = DEFAULT_MAX_PX
): Promise<string> {
  const rule = UPLOAD_ACCEPT[purpose]
  if (!rule.accept.split(",").includes(original.type))
    throw new Error("That file type isn't allowed")
  const file =
    purpose === "image" ? await shrinkImage(original, maxPx) : original
  if (file.size > rule.maxMb * 1024 * 1024)
    throw new Error(`Files can be up to ${rule.maxMb} MB`)
  const { uploadUrl, headers, url } = await api<{
    uploadUrl: string
    headers: Record<string, string>
    url: string
  }>(spaceApi(space, "uploads"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ purpose, contentType: file.type, size: file.size }),
  })
  const res = await fetch(uploadUrl, { method: "PUT", headers, body: file })
  if (!res.ok) throw new Error(`Upload failed (${res.status})`)
  return url
}
