import { MailCheckIcon } from "lucide-react"
import { Form, Link } from "react-router"

import { Field, FieldDescription, FieldGroup } from "~ui/primitives/field"
import { AuthHeading } from "~/features/auth/components/auth-page-header"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { SubmitButton } from "~/shared/forms/shared-forms-submit-button"
import type { FormResult } from "~/lib/forms"

export function CheckEmail({
  email,
  result,
}: {
  email: string | null
  result?: FormResult
}) {
  return (
    <FieldGroup>
      <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
        <MailCheckIcon className="size-6" />
      </div>
      <AuthHeading
        title="Check your email"
        description={
          email ? (
            <>
              We sent a verification link to{" "}
              <strong className="text-foreground">{email}</strong>. Open it to
              activate your account.
            </>
          ) : (
            "We sent you a verification link. Open it to activate your account."
          )
        }
      />
      <FormAlert result={result} />
      {email && (
        <Form method="post">
          <input type="hidden" name="email" value={email} />
          <Field>
            <SubmitButton variant="outline">Resend email</SubmitButton>
          </Field>
        </Form>
      )}
      <FieldDescription className="text-center">
        Already verified?{" "}
        <Link to="/login" className="underline underline-offset-4">
          Sign in
        </Link>
      </FieldDescription>
    </FieldGroup>
  )
}
