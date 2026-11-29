// /waitlist/confirm?token=…: the link in the confirmation email.
import { siteConfig } from "~/config/site"

import { WaitlistPageLayout } from "../components/waitlist-page-layout"
import { WaitlistTokenPanel } from "../components/waitlist-token-panel"
import { waitlistApi } from "../waitlist-api"

export const meta = () => [
  { title: "Confirm your place" },
  { name: "robots", content: "noindex" },
]

export default function WaitlistConfirmPage() {
  return (
    <WaitlistPageLayout
      title="Confirm your place"
      description={`One click, and you're on the ${siteConfig.name} waitlist.`}
    >
      <WaitlistTokenPanel
        action="Confirm my place"
        run={waitlistApi.confirm}
        done="You're on the list. We'll email you once, the day we open."
      />
    </WaitlistPageLayout>
  )
}
