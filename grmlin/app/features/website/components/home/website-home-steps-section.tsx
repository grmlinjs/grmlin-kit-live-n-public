// How it works, in the brand-colour band: four numbered dark panels, from a
// fresh clone to a live site, each showing what you'd type and see.
import { Band } from "~/features/website/components/parts/website-parts-band-section"

const STEPS = [
  {
    title: "Set it up",
    text: "One command makes your settings, the database and a first admin.",
    code: ["$ bun run grm:setup", "✓ database ready", "✓ demo data loaded"],
  },
  {
    title: "Add a feature",
    text: "Each feature is a folder with its own switch, pages and API.",
    code: [
      "$ bun run grm:make invoices",
      "✓ app/modules/invoices",
      "✓ switched on",
    ],
  },
  {
    title: "Take payments",
    text: "Your plans, created at Polar, Paddle or Stripe from the config.",
    code: [
      "$ bun run grm:billing sync",
      "✓ pro: monthly, yearly",
      "✓ ids saved",
    ],
  },
  {
    title: "Go live",
    text: "Built on your machine, uploaded to Netlify, Cloudflare or a server.",
    code: ["$ bun run grm:deploy --prod", "✓ checks passed", "✓ live"],
  },
]

export const Steps = () => (
  <Band accent>
    <h2 className="web-title-m max-w-4xl">
      Clone it once. Ship every feature on top.
    </h2>
    <ol className="mt-14 grid gap-px border border-(--web-ink)/40 bg-(--web-ink)/40 md:grid-cols-2 lg:mt-20">
      {STEPS.map((step, i) => (
        <li key={step.title} className="web-dark p-7 sm:p-9">
          <h3 className="text-lg">
            <span className="mr-2 text-primary">{i + 1}</span>
            {step.title}
          </h3>
          <p className="mt-2 text-(--web-text)">{step.text}</p>
          <pre className="web-code mt-6 text-(--web-text)">
            {step.code.map((line) => (
              <span
                key={line}
                className={
                  line.startsWith("✓") ? "block text-primary" : "block"
                }
              >
                {line}
              </span>
            ))}
          </pre>
        </li>
      ))}
    </ol>
    <p className="mt-6 text-(--web-text)">
      Then write the part that's yours. The rest is already done.
    </p>
  </Band>
)
