import { Form } from "react-router"

import { Field, FieldSeparator } from "~ui/primitives/field"
import { SubmitButton } from "~/shared/forms/shared-forms-submit-button"
import type { SocialProvider } from "~/features/auth/auth-schemas"

const providers: Record<
  SocialProvider,
  { label: string; icon: React.ReactNode }
> = {
  github: {
    label: "GitHub",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
        />
      </svg>
    ),
  },
  google: {
    label: "Google",
    // Google's own four-colour "G" (their brand rules ask for it as is).
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81Z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.27v3.11A12 12 0 0 0 12 24Z"
        />
        <path
          fill="#FBBC05"
          d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.6H1.27a12 12 0 0 0 0 10.8l4.01-3.11Z"
        />
        <path
          fill="#EA4335"
          d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.53 11.53 0 0 0 12 0 12 12 0 0 0 1.27 6.6l4.01 3.11C6.22 6.88 8.87 4.77 12 4.77Z"
        />
      </svg>
    ),
  },

}

/**
 * One POST per provider to the page's own action (intent="social"), which
 * starts the OAuth flow server-side. Renders nothing if no provider is configured.
 */
export function SocialButtons({
  enabled,
  redirectTo,
  verb = "Continue",
}: {
  enabled: SocialProvider[]
  redirectTo?: string
  verb?: string
}) {
  if (enabled.length === 0) return null
  return (
    <>
      <FieldSeparator>Or continue with</FieldSeparator>
      <Field className="gap-2">
        {enabled.map((id) => (
          <Form method="post" key={id} replace>
            <input type="hidden" name="provider" value={id} />
            {redirectTo && (
              <input type="hidden" name="redirectTo" value={redirectTo} />
            )}
            <SubmitButton
              intent={`social:${id}`}
              variant="outline"
              className="w-full"
            >
              {providers[id].icon}
              {verb} with {providers[id].label}
            </SubmitButton>
          </Form>
        ))}
      </Field>
    </>
  )
}
