import { useState } from "react"
import { Form, redirect } from "react-router"

import { spacePath } from "~grmcore/modules/areas"

import { SharedLoading } from "~ui/shared/shared-loading"
import { SharedBrandLogo } from "~/shared/shared-brand-logo"
import { Field, FieldDescription, FieldGroup } from "~ui/primitives/field"
import { workspaceSchema } from "~/features/space/space-schemas"
import { toSpaceSlug } from "~grmcore/spaces"
import { authClient } from "~/features/auth/auth-client"
import { AuthHeading } from "~/features/auth/components/auth-page-header"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { SubmitButton } from "~/shared/forms/shared-forms-submit-button"
import { TextField } from "~/shared/forms/shared-forms-text-field"
import { myWorkspaces, requireSession } from "~/features/auth/auth-guards"
import { isTeamRole } from "~/features/auth/auth-permissions"
import { parseForm, type FormResult } from "~/lib/forms"

import type { Route } from "./+types/space-new-page"

export const meta = () => [
  { title: "Create a space" },
  { name: "robots", content: "noindex" },
]

// /space/new: create another space. (Your first one is created for you at
// /space, so nobody has to start here.)
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  await requireSession(request)
  const team = (await myWorkspaces()).filter((m) => isTeamRole(m.role))
  return { hasSpaces: team.length > 0 }
}

export async function clientAction({
  request,
}: Route.ClientActionArgs): Promise<FormResult | Response> {
  const { data, fieldErrors } = parseForm(
    workspaceSchema,
    await request.formData()
  )
  if (!data) return { fieldErrors }
  const org = authClient().organization
  const { data: check } = await org.checkSlug({ slug: data.slug })
  if (!check?.status)
    return { fieldErrors: { slug: ["That address is taken"] } }
  const { data: created, error } = await org.create({
    name: data.name,
    slug: data.slug,
  })
  if (error || !created)
    return { error: error?.message ?? "Could not create the space." }
  return redirect(spacePath(created.slug))
}

export function HydrateFallback() {
  return <SharedLoading fullPage />
}

export default function NewSpace({
  actionData,
  loaderData,
}: Route.ComponentProps) {
  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [slugTouched, setSlugTouched] = useState(false)
  const another = loaderData.hasSpaces
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-8 p-6">
      <SharedBrandLogo variant="full" />
      <div className="w-full max-w-sm">
        <Form method="post" replace>
          <FieldGroup>
            <AuthHeading
              title={another ? "New space" : "Create a space"}
              description="A space holds your team, your guests and your data."
            />
            <FormAlert result={actionData} />
            <TextField
              name="name"
              label="Space name"
              placeholder="Acme Inc"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (!slugTouched) setSlug(toSpaceSlug(e.target.value))
              }}
              result={actionData}
            />
            <TextField
              name="slug"
              label="Address"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true)
                // Keep dashes while typing ("my-" on the way to "my-space");
                // the form check refuses one left at the end.
                setSlug(
                  e.target.value
                    .toLowerCase()
                    .replace(/[^a-z0-9-]+/g, "-")
                    .slice(0, 40)
                )
              }}
              result={actionData}
              description={
                <>Your guests' portal: /portal/{slug || "your-space"}</>
              }
            />
            <Field>
              <SubmitButton>Create space</SubmitButton>
              {another && (
                <FieldDescription className="text-center">
                  <a href="/space" className="underline underline-offset-4">
                    Cancel
                  </a>
                </FieldDescription>
              )}
            </Field>
          </FieldGroup>
        </Form>
      </div>
    </div>
  )
}
