// About: who backs the company, as a grid of cells. A joke on grmlin.org:
// Grmlin is free and open source, so nobody invested. Put your real
// investors here (or delete the section) on your own site.
import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { cn } from "~ui/lib/utils"

const investors = [
  { name: "Big Bird", firm: "Nest Egg Capital" },
  { name: "Cookie Monster", firm: "Crumb Ventures" },
  { name: "Count von Count", firm: "One, Two, Three Partners" },
  { name: "Oscar the Grouch", firm: "Trash Can Holdings" },
  { name: "Elmo", firm: "Tickle Fund" },
]

/** Monogram colours: the theme's chart colours, so light and dark both work. */
const TINTS = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
]

const initials = (name: string) =>
  name
    .split(" ")
    .filter((w) => /^[A-Z]/.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join("")

export function Investors() {
  return (
    <Band innerClassName="px-0 pb-0 md:px-0 lg:px-0 lg:pb-0">
      <div className="space-y-4 px-5 md:px-10 lg:px-14">
        <h2 className="text-[clamp(2rem,4vw,3rem)]">Our investors</h2>
        <p className="max-w-xl text-lg text-foreground/80">
          Grmlin is free and open source, so nobody actually invested. If they
          had, we'd want it to be this lot.
        </p>
      </div>
      <ul className="mt-12 grid grid-cols-2 gap-px border-t border-(--web-rail) bg-(--web-line) sm:grid-cols-3 lg:grid-cols-5">
        {investors.map((investor, i) => (
          <li key={investor.name} className="min-w-0 bg-background p-6 lg:p-8">
            <span
              aria-hidden
              className={cn(
                "flex size-20 items-center justify-center rounded-full font-display text-2xl text-foreground",
                TINTS[i % TINTS.length]
              )}
            >
              {initials(investor.name)}
            </span>
            <h3 className="mt-5 truncate">{investor.name}</h3>
            <p className="web-mono mt-1 truncate text-muted-foreground">
              {investor.firm}
            </p>
          </li>
        ))}
      </ul>
    </Band>
  )
}
