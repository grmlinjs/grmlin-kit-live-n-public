// One request for many callers at the same moment.
//   const spaces = await inFlight("my-workspaces", () => api(...))
// A page's loaders run in parallel (the layout's and the page's): when two
// ask for the same thing they share one request. Nothing is cached: once it
// settles, the next call asks the server again, so nothing goes stale.
const pending = new Map<string, Promise<unknown>>()

export function inFlight<T>(key: string, run: () => Promise<T>): Promise<T> {
  const existing = pending.get(key) as Promise<T> | undefined
  if (existing) return existing
  const request = run().finally(() => pending.delete(key))
  pending.set(key, request)
  return request
}
