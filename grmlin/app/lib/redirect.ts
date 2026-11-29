/**
 * Only allow paths on this site as post-login destinations, so
 * `?redirectTo=https://evil.example` can't turn login into an open redirect.
 *
 * Browsers drop tabs and newlines from URLs and read "\" as "/", so
 * "/<TAB>/evil.com" or "/\evil.com" means "//evil.com": another site. Any
 * control character or backslash is refused, and what's left must resolve
 * to this origin.
 */
export function safeRedirect(
  to: FormDataEntryValue | string | null | undefined,
  fallback = "/space"
): string {
  if (typeof to !== "string" || !to.startsWith("/")) return fallback
  if (/[\u0000-\u001f\u007f\\]/.test(to) || to.startsWith("//")) return fallback
  const base = "https://same-origin.invalid"
  try {
    const url = new URL(to, base)
    if (url.origin !== base) return fallback
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return fallback
  }
}
