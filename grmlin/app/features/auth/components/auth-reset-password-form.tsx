import { Form, Link } from "react-router"
import { Field, FieldDescription, FieldGroup } from "~ui/primitives/field"
import { AuthHeading } from "~/features/auth/components/auth-page-header"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { SubmitButton } from "~/shared/forms/shared-forms-submit-button"
import { TextField } from "~/shared/forms/shared-forms-text-field"
import { PASSWORD_MIN } from "~/features/auth/auth-schemas"
import type { FormResult } from "~/lib/forms"

export const backToLogin = (
  <FieldDescription className="text-center">
    <Link to="/login" className="underline underline-offset-4">
      Back to login
    </Link>
  </FieldDescription>
)

export function ResetPasswordForm({
  token,
  result,
}: {
  token: string | null
  result?: FormResult
}) {
  if (!token) {
    return (
      <FieldGroup>
        <AuthHeading
          title="Link expired"
          description="This password reset link is invalid or has expired."
        />
        <Field>
          <Link
            to="/forgot-password"
            className="text-center text-sm underline underline-offset-4"
          >
            Request a new link
          </Link>
        </Field>
        {backToLogin}
      </FieldGroup>
    )
  }
  return (
    <FieldGroup>
      <AuthHeading
        title="Choose a new password"
        description="You'll be signed out of every other device."
      />
      <FormAlert result={result} />
      <Form method="post" className="flex flex-col gap-6">
        <input type="hidden" name="token" value={token} />
        <TextField
          name="password"
          type="password"
          label="New password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN}
          required
          result={result}
        />
        <TextField
          name="confirmPassword"
          type="password"
          label="Confirm new password"
          autoComplete="new-password"
          required
          result={result}
        />
        <Field>
          <SubmitButton>Update password</SubmitButton>
        </Field>
      </Form>
      {backToLogin}
    </FieldGroup>
  )
}
