// The home page's product block: a dark band with the title on the left and
// tabs on the right; the panel below shows a real piece of Grmlin for each
// tab (the config file, the commands, the payment providers, the checks), so
// it stays true as the product changes.
import { useState } from "react"

import { Check } from "lucide-react"

import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { publicConfig } from "~/config/public"
import { cn } from "~ui/lib/utils"

const TABS = {
  config: {
    label: "Config",
    text: "Features, roles, plans and providers live in one file. Turn one on, the app follows.",
  },
  commands: {
    label: "Commands",
    text: "One command per job, from a fresh clone to a live site.",
  },
  payments: {
    label: "Payments",
    text: "Pick a provider; checkout, the billing portal and webhooks are wired.",
  },
  checks: {
    label: "Checks",
    text: "Types, tests and the module rules, before every commit.",
  },
} as const
type Tab = keyof typeof TABS

const CONFIG_LINES = [
  { key: "website", on: true, note: "pages, blog, docs" },
  { key: "billing", on: true, note: "polar, paddle or stripe" },
  { key: "team", on: true, note: "invites and roles" },
  { key: "waitlist", on: false, note: "before launch" },
  { key: "support", on: true, note: "inbox per space" },
]

const COMMANDS = [
  { cmd: "grm:setup", says: "database, first admin and keys, ready" },
  { cmd: "grm:make invoices", says: "a new feature, in its own folder" },
  { cmd: "grm:billing sync", says: "your plans, created at the provider" },
  { cmd: "grm:deploy --prod", says: "built here, live in a minute" },
]

const PROVIDERS = [
  { name: "Polar", tax: "handled for you", checkout: "a page at Polar" },
  { name: "Paddle", tax: "handled for you", checkout: "over your page" },
  { name: "Stripe", tax: "yours to file", checkout: "a page at Stripe" },
]

const CHECKS = ["Module rules", "Types", "Unit tests"]

const FILE: Record<Tab, string> = {
  config: "grmlin.config.ts",
  commands: "terminal",
  payments: "billing.provider",
  checks: "bun run grm:check",
}

export const Features = () => {
  const [tab, setTab] = useState<Tab>("config")

  return (
    <Band id="features" ink innerClassName="pb-0 lg:pb-0">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end">
        <h2 className="web-title-m">
          Clone it, run it, own it. Every line is yours.
        </h2>
        <div className="space-y-5">
          <div
            role="tablist"
            aria-label="What's in the box"
            className="grid grid-cols-2 border border-(--web-line) sm:grid-cols-4"
          >
            {(Object.keys(TABS) as Tab[]).map((key, i) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={cn(
                  "px-4 py-3 font-display font-medium transition-colors",
                  i > 0 && "sm:border-l sm:border-(--web-line)",
                  i % 2 === 1 && "max-sm:border-l max-sm:border-(--web-line)",
                  i > 1 && "max-sm:border-t max-sm:border-(--web-line)",
                  tab === key
                    ? "bg-foreground text-background"
                    : "text-(--web-text) hover:bg-white/5"
                )}
              >
                {TABS[key].label}
              </button>
            ))}
          </div>
          <p className="text-lg text-(--web-text)">{TABS[tab].text}</p>
        </div>
      </div>

      {/* The panel: a window on a dotted field, cut off by the band's edge. */}
      <div
        className="mt-14 border-x border-t border-(--web-line) px-4 pt-10 sm:px-10 lg:mt-20 lg:px-20 lg:pt-14"
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in oklch, var(--primary) 35%, transparent) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      >
        <div className="min-w-0 border-x border-t border-(--web-line) bg-card">
          <div className="flex items-center justify-between border-b border-(--web-line) px-5 py-3 font-mono text-xs text-muted-foreground">
            <span>{FILE[tab]}</span>
            <span>{publicConfig.name}</span>
          </div>
          <div className="web-code min-h-72 max-w-full overflow-x-auto p-5 text-[0.8125rem] sm:p-8 sm:text-sm">
            {tab === "config" && (
              <pre>
                <span className="text-muted-foreground">modules</span>: {"{"}
                {CONFIG_LINES.map((line) => (
                  <span key={line.key} className="block pl-5">
                    {line.key}:{" "}
                    <span
                      className={
                        line.on ? "text-primary" : "text-muted-foreground"
                      }
                    >
                      {String(line.on)}
                    </span>
                    ,{" "}
                    <span className="text-muted-foreground">
                      // {line.note}
                    </span>
                  </span>
                ))}
                {"}"}
              </pre>
            )}
            {tab === "commands" && (
              <ul className="space-y-4">
                {COMMANDS.map((c) => (
                  <li key={c.cmd}>
                    <span className="text-muted-foreground">$ </span>bun run{" "}
                    {c.cmd}
                    <span className="block pl-4 text-primary"># {c.says}</span>
                  </li>
                ))}
              </ul>
            )}
            {tab === "payments" && (
              <table className="w-full text-left">
                <thead className="text-muted-foreground">
                  <tr>
                    <th className="pr-6 pb-3 font-normal">PROVIDER</th>
                    <th className="pr-6 pb-3 font-normal">SALES TAX</th>
                    <th className="pb-3 font-normal">CHECKOUT</th>
                  </tr>
                </thead>
                <tbody>
                  {PROVIDERS.map((p) => (
                    <tr key={p.name}>
                      <td className="py-1.5 pr-6 text-primary">{p.name}</td>
                      <td className="py-1.5 pr-6">{p.tax}</td>
                      <td className="py-1.5">{p.checkout}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {tab === "checks" && (
              <ul className="space-y-3">
                {CHECKS.map((check, i) => (
                  <li key={check} className="flex items-center gap-3">
                    <span className="text-muted-foreground">{i + 1}.</span>
                    {check}
                    <Check className="size-4 shrink-0 text-primary" />
                    <span className="text-primary">passed</span>
                  </li>
                ))}
                <li className="pt-3 text-primary">All checks passed.</li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </Band>
  )
}
