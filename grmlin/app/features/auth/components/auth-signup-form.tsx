import { Form, Link } from "react-router"
import { startLink } from "~/config/public"

import { Field, FieldDescription, FieldGroup } from "~ui/primitives/field"
import { AuthHeading } from "~/features/auth/components/auth-page-header"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { SubmitButton } from "~/shared/forms/shared-forms-submit-button"
import { TextField } from "~/shared/forms/shared-forms-text-field"
import { SocialButtons } from "~/features/auth/components/auth-social-buttons"
import { PASSWORD_MIN, type SocialProvider } from "~/features/auth/auth-schemas"
import type { FormResult } from "~/lib/forms"

export function SignupForm({
  result,
  providers,
  redirectTo,
  enabled = true,
}: {
  result?: FormResult
  providers: SocialProvider[]
  redirectTo?: string
  /** grmlin.config → modules.auth.signup */
  enabled?: boolean
}) {
  if (!enabled) {
    return (
      <FieldGroup>
        <AuthHeading
          title="Sign-ups are closed"
          description="New accounts aren't open right now."
        />
        {startLink().kind === "waitlist" && (
          <FieldDescription className="text-center">
            <Link to="/waitlist" className="underline underline-offset-4">
              Join the waitlist
            </Link>{" "}
            and we'll email you the day we open.
          </FieldDescription>
        )}
        <FieldDescription className="text-center">
          Already have an account?{" "}
          <Link to="/login" className="underline underline-offset-4">
            Sign in
          </Link>
        </FieldDescription>
      </FieldGroup>
    )
  }
  return (
    <FieldGroup>
      <AuthHeading
        title="Create your account"
        description="Fill in the form below to create your account"
      />
      <FormAlert result={result} />
      <Form method="post" replace className="flex flex-col gap-6">
        {/* e.g. /invite/<id>: the verification link brings them back there. */}
        {redirectTo && (
          <input type="hidden" name="redirectTo" value={redirectTo} />
        )}
        <TextField
          name="name"
          label="Full Name"
          placeholder="John Doe"
          autoComplete="name"
          required
          result={result}
        />
        <TextField
          name="email"
          type="email"
          label="Email"
          placeholder="m@example.com"
          autoComplete="email"
          required
          result={result}
          description="We'll send a link to confirm this address."
        />
        <TextField
          name="password"
          type="password"
          label="Password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN}
          required
          result={result}
          description={`Must be at least ${PASSWORD_MIN} characters long.`}
        />
        <TextField
          name="confirmPassword"
          type="password"
          label="Confirm Password"
          autoComplete="new-password"
          required
          result={result}
        />
        <Field>
          <SubmitButton intent="email">Create Account</SubmitButton>
        </Field>
      </Form>
      <SocialButtons
        enabled={providers}
        redirectTo={redirectTo}
        verb="Sign up"
      />
      <FieldDescription className="px-6 text-center">
        Already have an account?{" "}
        <Link
          to={
            redirectTo
              ? `/login?${new URLSearchParams({ redirectTo })}`
              : "/login"
          }
          className="underline underline-offset-4"
        >
          Sign in
        </Link>
      </FieldDescription>
    </FieldGroup>
  )
}
