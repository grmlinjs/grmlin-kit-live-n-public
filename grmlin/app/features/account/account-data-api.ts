// Account → Your data: talks to /api/me/deletion and Better Auth's delete-user.
import { authClient } from "~/features/auth/auth-client"
import { api } from "~/lib/api"

export type SpaceSummary = { id: string; name: string; slug: string }

/** What deleting the account would do (grmcore/server/privacy → deletionPlan). */
export type DeletionPlan = {
  spacesDeleted: SpaceSummary[]
  spacesLeft: SpaceSummary[]
  blockers: {
    space: SpaceSummary
    problem: string
    fix: string
    page: "billing" | "team"
  }[]
}

/** Where "Download my data" points: a JSON file, straight from the server. */
export const EXPORT_URL = "/api/me/export"

export const deletionPlan = () => api<DeletionPlan>("/api/me/deletion")

/**
 * Ask for the confirmation email. Nothing is deleted until the person opens
 * the link; then they land on /login?deleted=1.
 */
export async function requestDeletion() {
  const { error } = await authClient().deleteUser({
    callbackURL: "/login?deleted=1",
  })
  if (error)
    throw new Error(error.message ?? "Couldn't send the email. Try again.")
}
