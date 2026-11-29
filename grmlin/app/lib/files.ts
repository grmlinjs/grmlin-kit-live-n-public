const ATTACHMENT_PREFIX = "attachment:"

/**
 * Resolve an avatar/file src. "attachment:<id>" points at an upload stored in
 * Postgres and is served by the files resource route; anything else is a URL.
 */
export function useFileUrl(src?: string | null): string | undefined {
  if (!src) return undefined
  if (src.startsWith(ATTACHMENT_PREFIX)) {
    return `/api/files/${encodeURIComponent(src.slice(ATTACHMENT_PREFIX.length))}`
  }
  return src
}
