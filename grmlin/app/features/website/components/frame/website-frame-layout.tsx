// The website's frame: the top bar, the footer and the chat/WhatsApp buttons,
// in the website theme (app/website.css, scoped to `.website`). Used by
// app/routes/website/website-layout.tsx and by modules whose public pages
// should look like the website (blog, changelog, waitlist).
// Everything here is prerendered, so nothing may depend on the request.
import type { ReactNode } from "react"

import "~/website.css"

import { Footer } from "~/features/website/components/frame/website-frame-footer-section"
import { Navbar } from "~/features/website/components/frame/website-frame-header-nav"
import { CookieConsent } from "~/features/growth/components/growth-consent-banner"
import { TawkChat } from "~/features/growth/components/growth-chat-widget"
import { WhatsAppButton } from "~/features/growth/components/growth-whatsapp-button"

export function WebsiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="website relative flex min-h-svh flex-col antialiased">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppButton />
      <TawkChat />
      <CookieConsent />
    </div>
  )
}
