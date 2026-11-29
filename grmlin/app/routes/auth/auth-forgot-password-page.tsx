import { requestPasswordReset } from "~/features/auth/auth-actions"
import { ForgotPasswordForm } from "~/features/auth/components/auth-reset-request-form"
import { requireGuest } from "~/features/auth/auth-guards"

import type { Route } from "./+types/auth-forgot-password-page"

export const meta: Route.MetaFunction = () => [
  { title: "Forgot password" },
  { name: "robots", content: "noindex" },
]

export async function clientLoader() {
  await requireGuest()
  return null
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  return requestPasswordReset(await request.formData())
}

export default function ForgotPasswordPage({
  actionData,
}: Route.ComponentProps) {
  return <ForgotPasswordForm result={actionData} />
}
