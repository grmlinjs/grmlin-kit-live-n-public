import { useSearchParams } from "react-router"

import { publicConfig } from "~/config/public"
import { signUp, startSocialSignIn } from "~/features/auth/auth-actions"
import { SignupForm } from "~/features/auth/components/auth-signup-form"
import { requireGuest } from "~/features/auth/auth-guards"

import type { Route } from "./+types/auth-signup-page"

export const meta: Route.MetaFunction = () => [
  { title: "Sign up" },
  { name: "robots", content: "noindex" },
]

export async function clientLoader() {
  await requireGuest()
  return null
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const formData = await request.formData()
  const intent = String(formData.get("intent") ?? "")
  return intent.startsWith("social:")
    ? startSocialSignIn(formData)
    : signUp(formData)
}

export default function SignupPage({ actionData }: Route.ComponentProps) {
  const [params] = useSearchParams()
  const redirectTo = params.get("redirectTo") ?? undefined
  return (
    <SignupForm
      result={actionData ?? undefined}
      providers={publicConfig.auth.providers}
      redirectTo={redirectTo}
      // Closed sign-ups still take invited people; the server checks the
      // invitation (grmcore/server/auth/auth.server.ts → mayCreateAccount).
      enabled={
        publicConfig.auth.signup || Boolean(redirectTo?.startsWith("/invite/"))
      }
    />
  )
}
