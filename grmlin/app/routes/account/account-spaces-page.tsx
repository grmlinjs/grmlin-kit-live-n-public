// Every space you're in: open one, leave one, or start another.
import { PlusIcon } from "lucide-react"
import { Form, Link, useNavigation } from "react-router"

import { Badge } from "~ui/primitives/badge"
import { Section } from "~ui/shared/shared-section-card"
import { Button } from "~ui/primitives/button"
import { PageBody, PageHeader } from "~/shell/shell-page-header"
import { authClient } from "~/features/auth/auth-client"
import { isTeamRole, roleLabel } from "~/features/auth/auth-permissions"
import type { FormResult } from "~/lib/forms"
import { spacePath } from "~grmcore/modules/areas"

import type { Route } from "./+types/account-spaces-page"
import { useAccount } from "./account-layout"

export const meta: Route.MetaFunction = () => [{ title: "Your spaces" }]

export async function clientAction({
  request,
}: Route.ClientActionArgs): Promise<FormResult> {
  const form = await request.formData()
  const { error } = await authClient().organization.leave({
    organizationId: String(form.get("spaceId")),
  })
  // A space always keeps an owner (Better Auth refuses to remove the last).
  if (error?.code === "YOU_CANNOT_LEAVE_THE_ORGANIZATION_AS_THE_ONLY_OWNER")
    return {
      error: `You're the only owner of ${form.get("name")}. Make someone else an owner on its Team page first.`,
    }
  return error
    ? { error: error.message ?? "Could not leave the space." }
    : { success: `You left ${form.get("name")}.` }
}

export default function SpacesPage({ actionData }: Route.ComponentProps) {
  const { spaces } = useAccount()
  const busy = useNavigation().state !== "idle"
  return (
    <>
      <PageHeader
        title="Your spaces"
        description="Spaces you work in, and the ones you're a guest of."
        actions={
          <Button render={<Link to="/space/new" />} nativeButton={false}>
            <PlusIcon /> New space
          </Button>
        }
      />
      <PageBody>
        {actionData && (
          <p
            className={
              actionData.error
                ? "text-sm text-destructive"
                : "text-sm text-muted-foreground"
            }
          >
            {actionData.error ?? actionData.success}
          </p>
        )}
        <Section title="Spaces you're in" flush>
          <ul className="divide-y">
            {spaces.map((s) => {
              const team = isTeamRole(s.role)
              return (
                <li
                  key={s.id}
                  className="flex flex-wrap items-center gap-3 px-6 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{s.name}</span>
                      <Badge variant="secondary">{roleLabel(s.role)}</Badge>
                    </div>
                    <code className="text-xs text-muted-foreground">
                      {team ? spacePath(s.slug) : `/portal/${s.slug}`}
                    </code>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    render={
                      <Link
                        to={team ? spacePath(s.slug) : `/portal/${s.slug}`}
                      />
                    }
                    nativeButton={false}
                  >
                    Open
                  </Button>
                  <Form method="post">
                    <input type="hidden" name="spaceId" value={s.id} />
                    <input type="hidden" name="name" value={s.name} />
                    <Button
                      variant="ghost"
                      size="sm"
                      type="submit"
                      disabled={busy}
                    >
                      Leave
                    </Button>
                  </Form>
                </li>
              )
            })}
          </ul>
        </Section>
      </PageBody>
    </>
  )
}
