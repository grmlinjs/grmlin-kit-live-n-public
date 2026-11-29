// ============================================================
// File storage: any S3-compatible bucket
// ============================================================
// Neon Object Storage, Cloudflare R2, AWS S3, Tigris… all speak the S3 API.
// The browser uploads straight to the bucket with a short-lived signed URL,
// so files never pass through your functions (no size or time limits there).
//
// Env (Studio → Credentials → Storage):
//   STORAGE_ENDPOINT          S3 API endpoint, e.g. https://<account>.r2.cloudflarestorage.com
//   STORAGE_BUCKET            bucket name
//   STORAGE_ACCESS_KEY_ID / STORAGE_SECRET_ACCESS_KEY
//   STORAGE_REGION            "auto" for R2; the bucket's region elsewhere
//   STORAGE_PUBLIC_URL        where files are read from (public bucket URL / CDN)
// Unset → uploads are off and the UI hides its upload buttons.
// ============================================================

import { AwsClient } from "aws4fetch"

import { env } from "~grmcore/server/env.server"

export function storageConfig() {
  const e = env()
  if (
    !e.STORAGE_ENDPOINT ||
    !e.STORAGE_BUCKET ||
    !e.STORAGE_ACCESS_KEY_ID ||
    !e.STORAGE_SECRET_ACCESS_KEY ||
    !e.STORAGE_PUBLIC_URL
  )
    return null
  return {
    endpoint: e.STORAGE_ENDPOINT.replace(/\/$/, ""),
    bucket: e.STORAGE_BUCKET,
    region: e.STORAGE_REGION || "auto",
    publicUrl: e.STORAGE_PUBLIC_URL.replace(/\/$/, ""),
    client: new AwsClient({
      accessKeyId: e.STORAGE_ACCESS_KEY_ID,
      secretAccessKey: e.STORAGE_SECRET_ACCESS_KEY,
      service: "s3",
      region: e.STORAGE_REGION || "auto",
    }),
  }
}

const objectUrl = (
  s: NonNullable<ReturnType<typeof storageConfig>>,
  key: string
) =>
  `${s.endpoint}/${s.bucket}/${key.split("/").map(encodeURIComponent).join("/")}`

/**
 * A URL the browser can PUT one file to for 5 minutes. Content-Type and
 * Content-Length are part of the signature: the bucket rejects any other type
 * or size, so the limits below can't be skipped by a modified client.
 */
export async function presignUpload(input: {
  key: string
  contentType: string
  size: number
}) {
  const s = storageConfig()
  if (!s) throw new Error("Storage is not configured")
  const url = new URL(objectUrl(s, input.key))
  url.searchParams.set("X-Amz-Expires", "300")
  const headers = {
    "Content-Type": input.contentType,
    "Content-Length": String(input.size),
  }
  const signed = await s.client.sign(url.toString(), {
    method: "PUT",
    headers,
    aws: { signQuery: true, allHeaders: true },
  })
  return {
    uploadUrl: signed.url,
    // The browser sets Content-Length itself; it must send this Content-Type.
    headers: { "Content-Type": input.contentType },
    url: `${s.publicUrl}/${input.key}`,
  }
}

/**
 * A key the app may act on: plain path segments only. A ".." or "." segment
 * would be resolved by the URL the request goes to ("spaces/a/../b/x" is
 * "spaces/b/x"), so a check on the key's prefix could be walked round; "%",
 * "\\", "?" and "#" could do the same after decoding. Keys the app makes
 * (spaces/<id>/image/<yyyy-mm>/<uuid>.<ext>) never contain any of these.
 */
export function isSafeKey(key: string) {
  if (!key || /[\\%?#]/.test(key)) return false
  return key.split("/").every((seg) => seg !== "" && seg !== "." && seg !== "..")
}

/** Delete one object (e.g. when the record that used it goes). */
export async function deleteObject(key: string) {
  if (!isSafeKey(key)) throw new Error(`Refusing an unsafe storage key: ${key}`)
  const s = storageConfig()
  if (!s) return
  const res = await s.client.fetch(objectUrl(s, key), { method: "DELETE" })
  if (!res.ok && res.status !== 404)
    throw new Error(`Storage delete failed (${res.status})`)
}

/**
 * Delete every object whose key starts with `prefix` (e.g. "spaces/<id>/"
 * when a space is deleted). Lists 1,000 keys a page with ListObjectsV2.
 */
export async function deletePrefix(prefix: string) {
  const s = storageConfig()
  if (!s) return 0
  if (!prefix.endsWith("/")) throw new Error("A prefix ends with /")
  let deleted = 0
  let token: string | null = null
  do {
    const url = new URL(`${s.endpoint}/${s.bucket}`)
    url.searchParams.set("list-type", "2")
    url.searchParams.set("prefix", prefix)
    if (token) url.searchParams.set("continuation-token", token)
    const res = await s.client.fetch(url.toString())
    if (!res.ok) throw new Error(`Storage list failed (${res.status})`)
    const xml = await res.text()
    const keys = [...xml.matchAll(/<Key>([^<]*)<\/Key>/g)].map((m) =>
      unescapeXml(m[1]!)
    )
    for (const key of keys) await deleteObject(key)
    deleted += keys.length
    token = /<IsTruncated>true<\/IsTruncated>/.test(xml)
      ? unescapeXml(xml.match(/<NextContinuationToken>([^<]*)</)?.[1] ?? "") ||
        null
      : null
  } while (token)
  return deleted
}

const unescapeXml = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")

/** The object key for a public URL we handed out, or null for any other URL
 * (and for one whose key isn't a plain path: see isSafeKey). */
export function keyFromPublicUrl(url: string) {
  const s = storageConfig()
  if (!s || !url.startsWith(`${s.publicUrl}/`)) return null
  const key = url.slice(s.publicUrl.length + 1)
  return isSafeKey(key) ? key : null
}
