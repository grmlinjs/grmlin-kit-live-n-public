// /waitlist/leave?token=…: the "leave the list" link in every waitlist email.
import { siteConfig } from "~/config/site"

import { WaitlistPageLayout } from "../components/waitlist-page-layout"
import { WaitlistTokenPanel } from "../components/waitlist-token-panel"
import { waitlistApi } from "../waitlist-api"

export const meta = () => [
  { title: "Leave the waitlist" },
  { name: "robots", content: "noindex" },
]

export default function WaitlistLeavePage() {
  return (
    <WaitlistPageLayout
      title="Leave the waitlist"
      description={`We delete your email from the ${siteConfig.name} waitlist, and you won't hear from it again.`}
    >
      <WaitlistTokenPanel
        action="Take me off the list"
        destructive
        run={waitlistApi.leave}
        done="Done: your email is deleted from the waitlist."
      />
    </WaitlistPageLayout>
  )
}
