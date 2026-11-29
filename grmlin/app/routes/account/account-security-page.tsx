import {
  changePassword,
  signOutOtherSessions,
} from "~/features/auth/auth-actions"
import { PageBody, PageHeader } from "~/shell/shell-page-header"
import { PasswordCard } from "~/features/account/components/account-password-card"
import { SessionsCard } from "~/features/account/components/account-sessions-card"
import { TwoFactorCard } from "~/features/auth/components/auth-two-factor-card"
import type { FormResult } from "~/lib/forms"
import { useSearchParams } from "react-router"

import type { Route } from "./+types/account-security-page"
import { useAccount } from "./account-layout"

export const meta: Route.MetaFunction = () => [{ title: "Security" }]

export async function clientAction({
  request,
}: Route.ClientActionArgs): Promise<FormResult> {
  const form = await request.formData()
  switch (form.get("intent")) {
    case "password":
      return changePassword(form)
    case "sessions":
      return signOutOtherSessions()
    default:
      return { error: "Unknown action." }
  }
}

export default function SecurityPage({ actionData }: Route.ComponentProps) {
  const { user } = useAccount()
  const [params] = useSearchParams()
  return (
    <>
      <PageHeader
        title="Security"
        description="Your password, two-factor sign-in, and where you're signed in."
      />
      <PageBody>
        <PasswordCard result={actionData} />
        <TwoFactorCard
          enabled={Boolean(user.twoFactorEnabled)}
          required={params.get("twoFactor") === "required"}
        />
        <SessionsCard result={actionData} />
      </PageBody>
    </>
  )
}
