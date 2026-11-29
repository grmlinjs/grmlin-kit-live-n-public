// The waitlist's two emails. Every send goes through the outbox with a key,
// so a double click or a retried request never sends twice.
import { sendEmail } from "~grmcore/server/email/email.server"
import { actionEmail } from "~grmcore/server/email/templates.server"
import { env } from "~grmcore/server/env.server"
import grmlinConfig from "~grmcore/current"

const appUrl = () => env().APP_URL.replace(/\/$/, "")
const link = (page: "confirm" | "leave", token: string) =>
  `${appUrl()}/waitlist/${page}?token=${encodeURIComponent(token)}`

/** "Confirm your place": at most one a day per person (the key has the date). */
export function sendConfirm(entry: {
  id: string
  email: string
  token: string
}) {
  const day = new Date().toISOString().slice(0, 10)
  return sendEmail(
    actionEmail({
      to: entry.email,
      url: link("confirm", entry.token),
      subject: `Confirm your place on the ${grmlinConfig.name} waitlist`,
      heading: "One click to join the waitlist",
      body: `Confirm it's you, and we'll email you once when ${grmlinConfig.name} opens. Nothing else.`,
      cta: "Confirm my place",
      footnote: `Didn't sign up? Ignore this email and you won't hear from us. Changed your mind later? Leave the list: ${link("leave", entry.token)}`,
    }),
    { key: `waitlist-confirm:${entry.id}:${day}` }
  )
}

/** "We're open": once per person, ever. */
export function sendOpen(entry: { id: string; email: string; token: string }) {
  return sendEmail(
    actionEmail({
      to: entry.email,
      url: `${appUrl()}/signup`,
      subject: `${grmlinConfig.name} is open`,
      heading: "You waited, and we're open",
      body: `Thanks for waiting. You can create your ${grmlinConfig.name} account now.`,
      cta: "Create my account",
      footnote: `You got this because you joined our waitlist. It's the last email it sends. Leave the list: ${link("leave", entry.token)}`,
    }),
    { key: `waitlist-open:${entry.id}` }
  )
}
