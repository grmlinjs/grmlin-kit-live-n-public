// About, first band under the title: the story on the left, the numbers in
// a column of cells on the right. Sample words: replace with yours.
import { Band } from "~/features/website/components/parts/website-parts-band-section"

const stats = [
  { value: "$150M", label: "Raised" },
  { value: "20K", label: "Companies" },
  { value: "1.3B", label: "Monthly transactions" },
  { value: "1.5K", label: "Connections per minute" },
]

export function AboutHero() {
  return (
    <Band innerClassName="p-0 md:p-0 lg:p-0">
      <div className="grid lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6 px-5 py-16 text-lg text-foreground/80 md:px-10 lg:px-14 lg:py-20">
          <p className="text-2xl text-foreground md:text-3xl">
            Grmlin is bringing modern software to life with AI magic.
          </p>
          <p>
            At Grmlin, we are dedicated to transforming the way teams plan,
            execute, and deliver projects. Our mission is to provide our
            customers with an unbeatable edge over delays, inefficiencies, and
            disorganisation through actionable insights and seamless
            collaboration. We’ll stop at nothing to give you the tools you need
            to get every project across the finish line.
          </p>
          <p>
            We’re customer-obsessed — investing the time to understand every
            aspect of your workflow so that we can help you operate better than
            ever before. We’re all in this together because your success is our
            success. In our history as a company, we’ve never lost a customer,
            because when your projects succeed, so do we.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-px border-(--web-rail) bg-(--web-line) max-lg:border-t lg:grid-cols-1 lg:border-l">
          {stats.map((stat) => (
            <li
              key={stat.label}
              className="flex flex-col justify-center gap-2 bg-background px-6 py-8 lg:px-10"
            >
              <span className="font-display text-4xl md:text-5xl">
                {stat.value}
              </span>
              <span className="web-mono text-muted-foreground">
                {stat.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Band>
  )
}
