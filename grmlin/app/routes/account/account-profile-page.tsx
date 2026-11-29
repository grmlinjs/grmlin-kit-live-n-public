import { updateProfile } from "~/features/auth/auth-actions"
import { PageBody, PageHeader } from "~/shell/shell-page-header"
import { ProfileCard } from "~/features/account/components/account-profile-card"
import type { FormResult } from "~/lib/forms"

import type { Route } from "./+types/account-profile-page"
import { useAccount } from "./account-layout"

export const meta: Route.MetaFunction = () => [{ title: "Profile" }]

export async function clientAction({
  request,
}: Route.ClientActionArgs): Promise<FormResult> {
  return updateProfile(await request.formData())
}

export default function ProfilePage({ actionData }: Route.ComponentProps) {
  const { user } = useAccount()
  return (
    <>
      <PageHeader
        title="Profile"
        description="How you appear in every space you're part of."
      />
      <PageBody>
        <ProfileCard user={user} result={actionData} />
      </PageBody>
    </>
  )
}
