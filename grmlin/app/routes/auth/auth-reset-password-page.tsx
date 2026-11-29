import { useSearchParams } from "react-router"

import { resetPassword } from "~/features/auth/auth-actions"
import { ResetPasswordForm } from "~/features/auth/components/auth-reset-password-form"

import type { Route } from "./+types/auth-reset-password-page"

export const meta: Route.MetaFunction = () => [
  { title: "Reset password" },
  { name: "robots", content: "noindex" },
]

export async function clientAction({ request }: Route.ClientActionArgs) {
  return resetPassword(await request.formData())
}

// The emailed link goes through /api/auth/reset-password/:token, which redirects
// here with ?token=… (valid) or ?error=INVALID_TOKEN (expired/used).
export default function ResetPasswordPage({
  actionData,
}: Route.ComponentProps) {
  const [params] = useSearchParams()
  const token = params.get("error") ? null : params.get("token")
  return <ResetPasswordForm token={token} result={actionData} />
}
