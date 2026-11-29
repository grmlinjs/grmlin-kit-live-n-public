import { CircleAlertIcon, MailOpenIcon } from "lucide-react"
import { Form, Link, redirect } from "react-router"

import { SharedLoading } from "~ui/shared/shared-loading"
import { SharedBrandLogo } from "~/shared/shared-brand-logo"
import { Button } from "~ui/primitives/button"
import { Field, FieldDescription, FieldGroup } from "~ui/primitives/field"
import { authClient, getSession } from "~/features/auth/auth-client"
import { AuthHeading } from "~/features/auth/components/auth-page-header"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { SubmitButton } from "~/shared/forms/shared-forms-submit-button"
import type { FormResult } from "~/lib/forms"
import { isTeamRole, roleLabel } from "~/features/auth/auth-permissions"
import { spacePath } from "~grmcore/modules/areas"

import type { Route } from "./+types/invite-accept-page"

export const meta = () => [
  { title: "Invitation" },
  { name: "robots", content: "noindex" },
]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const session = await getSession()
  if (!session) return { signedIn: false as const, id: params.id }
  const { data, error } = await authClient().organization.getInvitation({
    query: { id: params.id },
  })
  return {
    signedIn: true as const,
    id: params.id,
    email: session.user.email,
    invitation: data,
    error: error?.message,
  }
}

export async function clientAction({
  params,
  request,
}: Route.ClientActionArgs): Promise<FormResult | Response> {
  const form = await request.formData()
  const org = authClient().organization
  if (form.get("intent") === "decline") {
    await org.rejectInvitation({ invitationId: params.id })
    return redirect("/")
  }
  const { data, error } = await org.acceptInvitation({
    invitationId: params.id,
  })
  if (error || !data)
    return { error: error?.message ?? "Could not accept the invitation." }
  const slug = String(form.get("slug") ?? "")
  return redirect(
    isTeamRole(data.member.role) ? spacePath(slug) : `/portal/${slug}`
  )
}

export function HydrateFallback() {
  return <SharedLoading fullPage />
}

export default function AcceptInvitation({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const back = encodeURIComponent(`/invite/${loaderData.id}`)
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-8 p-6">
      <SharedBrandLogo variant="full" />
      <div className="w-full max-w-sm">
        {!loaderData.signedIn ? (
          <FieldGroup>
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
              <MailOpenIcon className="size-6" />
            </div>
            <AuthHeading
              title="You've been invited"
              description="Sign in, or create your account with the email the invitation was sent to."
            />
            <Field className="gap-2">
              <Button
                render={<Link to={`/signup?redirectTo=${back}`} />}
                nativeButton={false}
              >
                Create account
              </Button>
              <Button
                variant="outline"
                render={<Link to={`/login?redirectTo=${back}`} />}
                nativeButton={false}
              >
                Sign in
              </Button>
            </Field>
          </FieldGroup>
        ) : !loaderData.invitation ? (
          <FieldGroup>
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
              <CircleAlertIcon className="size-6" />
            </div>
            <AuthHeading
              title="Invitation not available"
              description={`It may have expired or been cancelled, or it was sent to a different email than ${loaderData.email}.`}
            />
            <Button
              variant="outline"
              render={<Link to="/space" />}
              nativeButton={false}
            >
              Go to the app
            </Button>
          </FieldGroup>
        ) : (
          <Form method="post">
            <input
              type="hidden"
              name="slug"
              value={loaderData.invitation.organizationSlug}
            />
            <FieldGroup>
              <AuthHeading
                title={`Join ${loaderData.invitation.organizationName}`}
                description={
                  isTeamRole(loaderData.invitation.role)
                    ? `${loaderData.invitation.inviterEmail} invited you to join as ${roleLabel(loaderData.invitation.role)}.`
                    : `${loaderData.invitation.inviterEmail} invited you to their portal.`
                }
              />
              <FormAlert result={actionData} />
              <Field className="gap-2">
                <SubmitButton intent="accept">Accept invitation</SubmitButton>
                <SubmitButton intent="decline" variant="ghost">
                  Decline
                </SubmitButton>
              </Field>
              <FieldDescription className="text-center">
                Signed in as {loaderData.email}
              </FieldDescription>
            </FieldGroup>
          </Form>
        )}
      </div>
    </div>
  )
}
