import { useSearchParams } from "react-router"

import { resendVerification } from "~/features/auth/auth-actions"
import { CheckEmail } from "~/features/auth/components/auth-check-email-panel"

import type { Route } from "./+types/auth-verify-email-page"

export const meta: Route.MetaFunction = () => [
  { title: "Verify your email" },
  { name: "robots", content: "noindex" },
]

export async function clientAction({ request }: Route.ClientActionArgs) {
  return resendVerification(await request.formData())
}

export default function VerifyEmailPage({ actionData }: Route.ComponentProps) {
  const [params] = useSearchParams()
  return <CheckEmail email={params.get("email")} result={actionData} />
}
