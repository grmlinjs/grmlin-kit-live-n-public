import { Form } from "react-router"
import { Field, FieldGroup } from "~ui/primitives/field"
import { AuthHeading } from "~/features/auth/components/auth-page-header"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { SubmitButton } from "~/shared/forms/shared-forms-submit-button"
import { TextField } from "~/shared/forms/shared-forms-text-field"
import type { FormResult } from "~/lib/forms"
import { backToLogin } from "~/features/auth/components/auth-reset-password-form"

export function ForgotPasswordForm({ result }: { result?: FormResult }) {
  return (
    <FieldGroup>
      <AuthHeading
        title="Forgot your password?"
        description="Enter your email and we'll send you a link to reset it."
      />
      <FormAlert result={result} />
      {!result?.success && (
        <Form method="post" className="flex flex-col gap-6">
          <TextField
            name="email"
            type="email"
            label="Email"
            placeholder="m@example.com"
            autoComplete="email"
            required
            result={result}
          />
          <Field>
            <SubmitButton>Send reset link</SubmitButton>
          </Field>
        </Form>
      )}
      {backToLogin}
    </FieldGroup>
  )
}
