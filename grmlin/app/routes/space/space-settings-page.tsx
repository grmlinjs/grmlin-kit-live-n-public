import { Link, redirect } from "react-router"

import { PageBody, PageHeader } from "~/shell/shell-page-header"
import { SpaceCard } from "~/features/space/components/space-settings-card"
import { authClient } from "~/features/auth/auth-client"
import { myWorkspaces, requireSpace } from "~/features/auth/auth-guards"
import {
  roleCan,
  roleLabel,
  TEAM_ROLES,
} from "~/features/auth/auth-permissions"
import { ApiKeysCard } from "~/features/api-keys/components/api-keys-card"
import { OWNER } from "~grmcore/roles"
import { spaceApi, spacePath } from "~grmcore/modules/areas"
import { spaceSlugProblem } from "~grmcore/spaces"
import type { FormResult } from "~/lib/forms"
import { useSpace } from "~/features/space/space-current"

import type { Route } from "./+types/space-settings-page"

export const meta: Route.MetaFunction = () => [
  { title: "Settings" },
  { name: "robots", content: "noindex" },
]

/** Rename the space (space:update). The server checks the slug again. */
async function updateSpace(
  current: string,
  form: FormData
): Promise<FormResult | Response> {
  const name = String(form.get("name") ?? "").trim()
  const slug = String(form.get("slug") ?? "")
    .trim()
    .toLowerCase()
  const problem = spaceSlugProblem(slug)
  if (!name) return { fieldErrors: { name: ["Add a name"] }, intent: "space" }
  if (problem) return { fieldErrors: { slug: [problem] }, intent: "space" }
  const space = (await myWorkspaces()).find((m) => m.slug === current)
  if (!space) return { error: "Space not found.", intent: "space" }
  const { error } = await authClient().organization.update({
    organizationId: space.id,
    data: { name, ...(slug !== current && { slug }) },
  })
  if (error)
    return {
      error: error.message ?? "Could not save the space.",
      intent: "space",
    }
  // New address: go there (the old one now redirects).
  if (slug !== current) return redirect(spacePath(slug, "settings"))
  return { success: "Saved.", intent: "space" }
}

export async function clientAction({
  request,
  params,
}: Route.ClientActionArgs): Promise<FormResult | Response> {
  const formData = await request.formData()
  switch (formData.get("intent")) {
    case "space":
      return updateSpace(params.slug, formData)
    default:
      return { error: "Unknown action." }
  }
}

// Roles with space:update only; everyone else goes back to the overview.
export async function clientLoader({
  request,
  params,
}: Route.ClientLoaderArgs) {
  const { workspace } = await requireSpace(request, params.slug)
  if (!roleCan(workspace.role, "space:update"))
    throw redirect(spacePath(workspace.slug))
  return null
}

// Keys act as a team role, never as the owner.
const KEY_ROLES = TEAM_ROLES.filter((r) => r !== OWNER).map((r) => ({
  value: r,
  label: roleLabel(r),
}))

export default function SettingsPage({ actionData }: Route.ComponentProps) {
  const { workspace, can } = useSpace()
  return (
    <>
      <PageHeader
        title="Settings"
        description={
          <>
            {workspace.name}'s name and address. Your own profile and password
            are in <Link to="/account">your account</Link>.
          </>
        }
      />
      <PageBody>
        <SpaceCard space={workspace} result={actionData} />
        {can("apikey:manage") && (
          <ApiKeysCard
            url={spaceApi(workspace.slug, "api-keys")}
            roles={KEY_ROLES}
            example={spaceApi(workspace.slug, "sites")}
            description={
              <>
                For code on other servers: a key calls this space's API (
                <code>{spaceApi(workspace.slug)}/…</code>) with the role you
                pick. The full list is at <code>/api/openapi.json</code>.
              </>
            }
          />
        )}
      </PageBody>
    </>
  )
}
