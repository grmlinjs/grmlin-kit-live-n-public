// Sign-in step two for accounts with two-factor on: the authenticator code,
// or one of the backup codes. Better Auth keeps the half-done sign-in in a
// short-lived cookie between the two steps.
import { useState } from "react"
import { Form, Link, useSearchParams } from "react-router"

import { Checkbox } from "~ui/primitives/checkbox"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "~ui/primitives/field"
import { verifyTwoFactor } from "~/features/auth/auth-actions"
import { AuthHeading } from "~/features/auth/components/auth-page-header"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { SubmitButton } from "~/shared/forms/shared-forms-submit-button"
import { TextField } from "~/shared/forms/shared-forms-text-field"

import type { Route } from "./+types/auth-two-factor-page"

export const meta: Route.MetaFunction = () => [
  { title: "Two-factor sign-in" },
  { name: "robots", content: "noindex" },
]

export async function clientAction({ request }: Route.ClientActionArgs) {
  return verifyTwoFactor(await request.formData())
}

export default function TwoFactorPage({ actionData }: Route.ComponentProps) {
  const [params] = useSearchParams()
  const [backup, setBackup] = useState(false)
  return (
    <FieldGroup>
      <AuthHeading
        title="Two-factor sign-in"
        description={
          backup
            ? "Enter one of the backup codes you saved. Each works once."
            : "Enter the 6-digit code from your authenticator app."
        }
      />
      <FormAlert result={actionData ?? undefined} />
      <Form method="post" className="flex flex-col gap-6">
        <input
          type="hidden"
          name="redirectTo"
          value={params.get("redirectTo") ?? ""}
        />
        {backup && <input type="hidden" name="backup" value="on" />}
        <TextField
          key={backup ? "backup" : "totp"}
          name="code"
          label={backup ? "Backup code" : "Code"}
          inputMode={backup ? "text" : "numeric"}
          autoComplete="one-time-code"
          autoFocus
          required
        />
        <Field orientation="horizontal">
          <Checkbox id="trustDevice" name="trustDevice" />
          <FieldLabel htmlFor="trustDevice" className="font-normal">
            Trust this device for 30 days
          </FieldLabel>
        </Field>
        <Field>
          <SubmitButton>Verify</SubmitButton>
        </Field>
      </Form>
      <FieldDescription className="text-center">
        <button
          type="button"
          className="underline underline-offset-4"
          onClick={() => setBackup(!backup)}
        >
          {backup ? "Use the authenticator app" : "Use a backup code"}
        </button>
        {" · "}
        <Link to="/login" className="underline underline-offset-4">
          Start over
        </Link>
      </FieldDescription>
    </FieldGroup>
  )
}
