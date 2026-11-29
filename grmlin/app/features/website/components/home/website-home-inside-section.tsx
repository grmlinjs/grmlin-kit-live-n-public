// Everything in the box: the title on the left, a two-column list on the
// right, each item under a hairline rule.
import { Band } from "~/features/website/components/parts/website-parts-band-section"

const ITEMS = [
  {
    title: "Website, blog and docs",
    text: "Static pages built ahead of time. Fast, cheap to host and good for search.",
  },
  {
    title: "Sign-in that's done right",
    text: "Passwords, email links, two-factor and sessions, in your own database.",
  },
  {
    title: "Teams and roles",
    text: "Spaces for each customer, invites, roles and a portal for their guests.",
  },
  {
    title: "Payments ready",
    text: "Polar, Paddle or Stripe: checkout, the billing portal and webhooks, wired.",
  },
  {
    title: "Email that lands",
    text: "Transactional email through an outbox, so nothing is ever sent twice.",
  },
  {
    title: "A back office",
    text: "Studio: users, spaces, payments, content and settings in one place.",
  },
  {
    title: "Features as modules",
    text: "Each feature in its own folder with its own switch. Add, remove, restore.",
  },
  {
    title: "Jobs and storage",
    text: "Scheduled jobs, file uploads and error tracking on every host.",
  },
  {
    title: "Runs anywhere",
    text: "Netlify, Cloudflare or any Node server. Switch with one line.",
  },
  {
    title: "Free and open source",
    text: "MIT licensed. Read the code, change it, run it however you like.",
  },
]

export const Inside = () => (
  <Band id="inside">
    <div className="grid gap-12 lg:grid-cols-[19rem_1fr] lg:gap-16">
      <h2 className="web-title-s lg:sticky lg:top-24 lg:self-start">
        Everything a one-person SaaS needs.
      </h2>
      <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {ITEMS.map((item) => (
          <li key={item.title} className="web-rule">
            <h3 className="text-lg">{item.title}</h3>
            <p className="mt-2 text-(--web-text)">{item.text}</p>
          </li>
        ))}
      </ul>
    </div>
  </Band>
)
