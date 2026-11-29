// The uploads module's front door for server code (docs.grmlin.org/modules §6).
//   import { deleteSpaceFiles } from "~/modules/uploads/server/index.server"
import {
  deleteObject,
  deletePrefix,
  keyFromPublicUrl,
} from "~grmcore/server/storage/storage.server"

/**
 * Delete files a space no longer uses (a replaced photo, a deleted site).
 * Only this space's own uploads are touched: any other URL (another space's
 * file, an outside link) is skipped. Never throws: a file left behind is
 * better than a failed save, so failures are logged.
 */
export async function deleteSpaceFiles(spaceId: string, urls: string[]) {
  const own = `spaces/${spaceId}/`
  // Plain path segments only: "spaces/<own>/../<other>/x" starts with this
  // space's prefix but is another space's file once the URL is resolved.
  const plain = (key: string) =>
    !/[\\%?#]/.test(key) &&
    key.split("/").every((s) => s !== "" && s !== "." && s !== "..")
  const keys = urls
    .map((url) => (url ? keyFromPublicUrl(url) : null))
    .filter(
      (key): key is string => !!key && plain(key) && key.startsWith(own)
    )
  const results = await Promise.allSettled(keys.map(deleteObject))
  for (const [i, r] of results.entries())
    if (r.status === "rejected")
      console.error("[uploads] could not delete", keys[i], r.reason)
}

/** A deleted space's files go with it: everything under spaces/<id>/. */
export async function eraseSpace(spaceId: string) {
  const count = await deletePrefix(`spaces/${spaceId}/`)
  if (count)
    console.info(`[uploads] deleted ${count} files of space ${spaceId}`)
}
