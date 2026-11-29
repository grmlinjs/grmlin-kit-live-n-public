// /account/data: download what we hold about you, or delete your account
// (GDPR). The server side is grmcore/server/privacy.
import { PageBody, PageHeader } from "~/shell/shell-page-header"
import { DeleteAccountCard } from "~/features/account/components/account-delete-card"
import { ExportCard } from "~/features/account/components/account-export-card"

import type { Route } from "./+types/account-data-page"
import { useAccount } from "./account-layout"

export const meta: Route.MetaFunction = () => [{ title: "Your data" }]

export default function DataPage() {
  const { user, impersonatedBy } = useAccount()
  const impersonated = Boolean(impersonatedBy)
  return (
    <>
      <PageHeader
        title="Your data"
        description="It's yours: take a copy, or take it all away."
      />
      <PageBody>
        <ExportCard impersonated={impersonated} />
        <DeleteAccountCard email={user.email} impersonated={impersonated} />
      </PageBody>
    </>
  )
}
