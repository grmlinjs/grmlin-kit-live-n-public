// The problem Grmlin solves: a big title with the key words highlighted, and
// three ruled columns on what doing it the hard way costs.
import { Band } from "~/features/website/components/parts/website-parts-band-section"

const COSTS = [
  {
    title: "Stitching tools together",
    text: "A site builder, an auth service, a billing dashboard and an email tool, each with its own login, bill and way of breaking.",
  },
  {
    title: "Starting from a blank repo",
    text: "Weeks on sign-in, teams, webhooks and settings pages before the first line of the product people pay for.",
  },
  {
    title: "Renting what you could own",
    text: "Your customers and their data sit in someone else's service, priced per seat and per month, forever.",
  },
]

export const Problem = () => (
  <Band>
    <h2 className="web-title-l max-w-5xl">
      One person can't build{" "}
      <span className="web-mark">a whole team's stack</span>
    </h2>
    <ul className="mt-14 grid gap-10 md:grid-cols-3 lg:mt-20">
      {COSTS.map((c) => (
        <li key={c.title} className="web-rule">
          <h3 className="text-lg">{c.title}</h3>
          <p className="mt-3 text-(--web-text)">{c.text}</p>
        </li>
      ))}
    </ul>
  </Band>
)
