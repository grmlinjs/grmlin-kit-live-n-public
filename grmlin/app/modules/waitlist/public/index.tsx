// /waitlist: join before launch. ?ref=<where from> is kept with the entry.
import { useSearchParams } from "react-router"

import { siteConfig } from "~/config/site"
import { seo } from "~/lib/seo"

import { WaitlistJoinForm } from "../components/waitlist-join-form"
import { WaitlistPageLayout } from "../components/waitlist-page-layout"

export const meta = () =>
  seo({
    title: "Join the waitlist",
    description: `Be first in when ${siteConfig.name} opens.`,
    path: "/waitlist",
  })

export default function WaitlistPage() {
  const [params] = useSearchParams()
  return (
    <WaitlistPageLayout
      title="Join the waitlist"
      description={`${siteConfig.name} isn't open yet. Leave your email and we'll tell you the day it is.`}
    >
      <WaitlistJoinForm source={params.get("ref") ?? undefined} />
    </WaitlistPageLayout>
  )
}
