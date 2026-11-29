// Quick start: the title on the left, a terminal panel on a glow on the
// right with links under it, then three numbered steps.
import { useState } from "react"

import { Link } from "~/features/website/components/parts/website-parts-link-shims"

import { ArrowRight } from "lucide-react"

import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { siteConfig } from "~/config/site"

const COMMANDS = ["bun install", "bun run grm:setup", "bun run dev"]

const STEPS = [
  { title: "Install it", text: "Bun installs the app and its tools." },
  {
    title: "Set it up",
    text: "Paste a database address when asked; setup does the rest.",
  },
  {
    title: "Open it",
    text: "The website, the app and Studio, on localhost:5173.",
  },
]

export const QuickStart = () => {
  const [copied, setCopied] = useState(false)
  const docs = siteConfig.projects.docs
  const copy = async () => {
    await navigator.clipboard.writeText(COMMANDS.join("\n"))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Band>
      <div className="grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div className="space-y-6">
          <h2 className="web-title-s">
            Your SaaS, running locally, in five minutes.
          </h2>
          <p className="text-(--web-text)">
            You need <strong className="text-foreground">Bun</strong> and a free
            Postgres database (Neon works well).
          </p>
        </div>
        <div className="space-y-5">
          <div className="web-dark web-glow p-6 sm:p-10">
            <div className="border border-(--web-line) bg-card">
              <div className="flex items-center justify-between border-b border-(--web-line) px-4 py-2 font-mono text-xs text-muted-foreground">
                Terminal
                <button
                  type="button"
                  onClick={copy}
                  className="border border-(--web-line) px-2 py-1 uppercase transition-colors hover:bg-white/10"
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <pre className="web-code overflow-x-auto p-5">
                {COMMANDS.map((c) => (
                  <span key={c} className="block">
                    <span className="text-muted-foreground">$ </span>
                    {c}
                  </span>
                ))}
                <span className="mt-3 block text-muted-foreground">
                  # then open{" "}
                  <span className="text-primary">http://localhost:5173</span>
                </span>
              </pre>
            </div>
          </div>
          {docs && (
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <Link href={`${docs}/local-setup`} className="web-arrow-link">
                Local setup <ArrowRight className="size-4" />
              </Link>
              <Link href={`${docs}/deployment`} className="web-arrow-link">
                Deploy it <ArrowRight className="size-4" />
              </Link>
              <Link href={`${docs}/modules`} className="web-arrow-link">
                Add a feature <ArrowRight className="size-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
      <ol className="mt-16 grid gap-10 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="web-rule flex gap-4">
            <span className="font-display text-lg text-(--web-primary-text)">
              {i + 1}
            </span>
            <div>
              <h3 className="text-lg">{step.title}</h3>
              <p className="mt-2 text-(--web-text)">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Band>
  )
}
