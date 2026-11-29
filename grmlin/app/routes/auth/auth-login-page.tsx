import { useSearchParams } from "react-router"

import { publicConfig } from "~/config/public"
import { signIn, startSocialSignIn } from "~/features/auth/auth-actions"
import { DevLogin } from "~/features/auth/components/auth-dev-login-panel"
import { LoginForm } from "~/features/auth/components/auth-login-form"
import { requireGuest } from "~/features/auth/auth-guards"
import { safeRedirect } from "~/lib/redirect"

import type { Route } from "./+types/auth-login-page"

export const meta: Route.MetaFunction = () => [
  { title: "Login" },
  { name: "robots", content: "noindex" },
]

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  // Already signed in: straight on to where the link was going.
  const to = new URL(request.url).searchParams.get("redirectTo")
  await requireGuest(safeRedirect(to))
  return null
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const formData = await request.formData()
  const intent = String(formData.get("intent") ?? "")
  return intent.startsWith("social:")
    ? startSocialSignIn(formData)
    : signIn(formData)
}

export default function LoginPage({ actionData }: Route.ComponentProps) {
  const [params] = useSearchParams()
  // Better Auth sends OAuth failures back as ?error=<code>
  const error = params.get("error")
  const result =
    actionData ??
    (error === "signups_closed"
      ? {
          error:
            "Sign-ups are closed. You need an invitation to create an account.",
        }
      : error
        ? { error: "Sign-in with that provider failed. Try again." }
        : undefined)
  return (
    <>
      <LoginForm
        result={result}
        notice={
          params.has("reset")
            ? "Password updated. Sign in with your new password."
            : params.has("deleted")
              ? "Your account is deleted, along with the spaces only you used. Thank you for trying us."
              : undefined
        }
        providers={publicConfig.auth.providers}
        redirectTo={params.get("redirectTo") ?? undefined}
        signupEnabled={publicConfig.auth.signup}
      />
      <DevLogin />
    </>
  )
}
