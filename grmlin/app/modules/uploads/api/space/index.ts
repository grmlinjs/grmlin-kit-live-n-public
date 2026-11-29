// POST /api/spaces/<slug>/uploads { purpose, contentType, size } → a signed URL to PUT the file to.
// Answers { uploadUrl, headers, url }: PUT the file to uploadUrl, then save url.
// The space's team, with "upload:create"; files live under that space. Signing is core
// (grmcore/server/storage/storage.server.ts), so other modules can store files too.
import { z } from "zod"

import { spaceHandler } from "~grmcore/server/spaces/space.server"
import {
  presignUpload,
  storageConfig,
} from "~grmcore/server/storage/storage.server"

/** What can be uploaded, per purpose. Add your own (e.g. "document"). */
export const UPLOAD_RULES = {
  // No SVG: it can carry scripts.
  image: {
    types: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"],
    maxBytes: 5 * 1024 * 1024,
  },
} as const

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
}

const schema = z.object({
  purpose: z.enum(Object.keys(UPLOAD_RULES) as [keyof typeof UPLOAD_RULES]),
  contentType: z.string(),
  size: z.number().int().positive(),
})

export const POST = spaceHandler(
  { can: "upload:create", body: schema },
  async ({ body, space }) => {
    if (!storageConfig())
      return Response.json(
        { error: "Uploads are off: set the STORAGE_* variables" },
        { status: 503 }
      )
    const { purpose, contentType, size } = body
    const rule = UPLOAD_RULES[purpose]
    if (!(rule.types as readonly string[]).includes(contentType))
      return Response.json(
        { error: "That file type isn't allowed" },
        { status: 415 }
      )
    if (size > rule.maxBytes)
      return Response.json(
        { error: `Files can be up to ${rule.maxBytes / 1024 / 1024} MB` },
        { status: 413 }
      )
    // Random name: users' filenames never reach the bucket (or the URL).
    const month = new Date().toISOString().slice(0, 7)
    const key = `spaces/${space.id}/${purpose}/${month}/${crypto.randomUUID()}.${EXT[contentType] ?? "bin"}`
    return Response.json(await presignUpload({ key, contentType, size }))
  }
)
