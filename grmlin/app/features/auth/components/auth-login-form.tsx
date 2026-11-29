import { Form, Link } from "react-router"
import { startLink } from "~/config/public"

import { Field, FieldDescription, FieldGroup } from "~ui/primitives/field"
import { AuthHeading } from "~/features/auth/components/auth-page-header"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { SubmitButton } from "~/shared/forms/shared-forms-submit-button"
import { TextField } from "~/shared/forms/shared-forms-text-field"
import { SocialButtons } from "~/features/auth/components/auth-social-buttons"
import type { SocialProvider } from "~/features/auth/auth-schemas"
import type { FormResult } from "~/lib/forms"

export function LoginForm({
  result,
  notice,
  providers,
  redirectTo,
  signupEnabled = true,
}: {
  result?: FormResult
  /** Info from the URL, e.g. "Password updated — sign in". */
  notice?: string
  providers: SocialProvider[]
  redirectTo?: string
  signupEnabled?: boolean
}) {
  const signupHref = redirectTo
    ? `/signup?${new URLSearchParams({ redirectTo })}`
    : "/signup"
  return (
    <FieldGroup>
      <AuthHeading
        title="Login to your account"
        description="Enter your email below to login to your account"
      />
      <FormAlert
        result={result ?? (notice ? { success: notice } : undefined)}
      />
      <Form method="post" replace className="flex flex-col gap-6">
        {redirectTo && (
          <input type="hidden" name="redirectTo" value={redirectTo} />
        )}
        <TextField
          name="email"
          type="email"
          label="Email"
          placeholder="m@example.com"
          autoComplete="email"
          required
          result={result}
        />
        <TextField
          name="password"
          type="password"
          label="Password"
          autoComplete="current-password"
          required
          result={result}
          labelAside={
            <Link
              to="/forgot-password"
              className="text-xs underline-offset-4 hover:underline"
            >
              Forgot your password?
            </Link>
          }
        />
        <Field>
          <SubmitButton intent="email">Login</SubmitButton>
        </Field>
      </Form>
      <SocialButtons enabled={providers} redirectTo={redirectTo} verb="Login" />
      {signupEnabled ? (
        <FieldDescription className="text-center">
          Don&apos;t have an account?{" "}
          <Link to={signupHref} className="underline underline-offset-4">
            Sign up
          </Link>
        </FieldDescription>
      ) : (
        startLink().kind === "waitlist" && (
          <FieldDescription className="text-center">
            Not open yet.{" "}
            <Link to="/waitlist" className="underline underline-offset-4">
              Join the waitlist
            </Link>
          </FieldDescription>
        )
      )}
    </FieldGroup>
  )
}
