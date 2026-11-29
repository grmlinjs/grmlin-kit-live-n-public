// A button's async work, with its failure shown instead of lost:
//   onClick={() => attempt(() => sitesApi(slug).remove(id), "Couldn't delete")}
// Returns the result, or undefined when it failed (and a toast said why).
import { toast } from "sonner"

export async function attempt<T>(
  run: () => Promise<T>,
  fallback = "Something went wrong. Try again."
): Promise<T | undefined> {
  try {
    return await run()
  } catch (error) {
    toast.error(error instanceof Error && error.message ? error.message : fallback)
    return undefined
  }
}
