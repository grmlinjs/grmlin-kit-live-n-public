// "Your data" endpoints (Account → Your data): download it, and see what
// deleting the account would do. The deletion itself is Better Auth's
// /api/auth/delete-user (an emailed link), cleaned up by grmcore/server/privacy.
import { toSpaceSlug } from "~grmcore/spaces"
import grmlinConfig from "~grmcore/current"
import { requireApiSession } from "~grmcore/server/auth/session.server"
import {
  deletionPlan,
  exportAccount,
} from "~grmcore/server/privacy/privacy.server"

/** GET /api/me/export → a JSON file of everything held about you. */
export async function myExport(request: Request) {
  const session = await requireApiSession(request)
  if (session instanceof Response) return session
  // "Logged in as" someone: their data is theirs to download, not yours.
  if ((session.session as { impersonatedBy?: string | null }).impersonatedBy)
    return Response.json(
      {
        error:
          "Only the person themselves can download their data, not an admin logged in as them.",
      },
      { status: 403 }
    )
  const data = await exportAccount(session.user.id)
  if (!data) return Response.json({ error: "Not found" }, { status: 404 })
  const day = new Date().toISOString().slice(0, 10)
  const name = `${toSpaceSlug(grmlinConfig.name) || "account"}-my-data-${day}.json`
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
    },
  })
}

/** GET /api/me/deletion → { spacesDeleted, spacesLeft, blockers }. */
export async function myDeletion(request: Request) {
  const session = await requireApiSession(request)
  if (session instanceof Response) return session
  return Response.json(await deletionPlan(session.user.id))
}
