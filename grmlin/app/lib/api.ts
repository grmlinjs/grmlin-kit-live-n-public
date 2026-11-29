// ============================================================
// Browser → /api: JSON in, JSON out, the server's error message on failure
// ============================================================
/** fetch an /api endpoint as JSON; throws with the server's error message. */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok)
    throw new Error(
      (data as { error?: string }).error ?? `Request failed (${res.status})`
    )
  return data as T
}

/** A JSON request: api(url, send("POST", { name })). */
export const send = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
})
