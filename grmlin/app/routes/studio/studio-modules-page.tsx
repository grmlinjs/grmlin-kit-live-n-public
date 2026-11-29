import { useState } from "react"
import { toast } from "sonner"

import { Checkbox } from "~ui/primitives/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~ui/primitives/select"
import { Switch } from "~ui/primitives/switch"
import {
  patchConfig,
  studio,
  type StudioState,
} from "~/features/studio/studio-api"
import { Row } from "~/features/studio/components/studio-row-item"
import { Section } from "~/features/studio/components/studio-section-card"
import { StudioPage } from "~/features/studio/components/studio-page-layout"

import type { Route } from "./+types/studio-modules-page"

export async function clientLoader() {
  return studio<StudioState>("/state")
}

const areas = [
  { key: "website", label: "Website", hint: "Marketing site at /" },
  {
    key: "app",
    label: "App & auth",
    hint: "Sign-up, login, /space/<slug>, /account, /portal and Studio (needs /api)",
  },
] as const

const providers = [
  { id: "github", label: "GitHub" },
  { id: "google", label: "Google" },
] as const

const chatTools = [
  { id: "whatsapp", label: "WhatsApp button" },
  { id: "tawk", label: "Tawk.to live chat" },
] as const

const analyticsTools = [
  { id: "umami", label: "Umami" },
  { id: "plausible", label: "Plausible" },
  { id: "ga4", label: "Google Analytics 4" },
] as const

function toggle<T extends string>(list: T[], id: T, on: boolean): T[] {
  return on ? [...new Set([...list, id])] : list.filter((x) => x !== id)
}

export default function StudioModules({ loaderData }: Route.ComponentProps) {
  const [config, setConfig] = useState(loaderData.config)

  async function save(path: string[], value: unknown, next: typeof config) {
    setConfig(next)
    try {
      await patchConfig([{ path, value }])
      toast.success("Saved to grmlin.config.ts", {
        description:
          path[0] === "target"
            ? "The target only changes what `bun run build` packages; dev always runs on Node."
            : path[0] === "mode"
              ? "Mode: restart `bun run dev` to switch runtimes."
              : "The page reloads with the change.",
      })
    } catch (e) {
      toast.error((e as Error).message)
      setConfig(loaderData.config)
    }
  }

  return (
    <StudioPage
      title="Modules"
      description="Turn parts of the app on and off. Changes are written to grmlin.config.ts."
    >
      <Section title="Areas">
        {areas.map((a) => (
          <Row key={a.key} label={a.label} hint={a.hint}>
            <Switch
              checked={config.modules[a.key] as boolean}
              onCheckedChange={(v) =>
                save(["modules", a.key], v, {
                  ...config,
                  modules: { ...config.modules, [a.key]: v },
                })
              }
              aria-label={a.label}
            />
          </Row>
        ))}
      </Section>

      <Section title="Modules">
        {loaderData.modules.map((m) => {
          const on = config.modules[m.id] !== false
          const isOn = (id: string) => config.modules[id] !== false
          // Keep the build valid: no switching off what an enabled module
          // needs, and no switching on a module whose needs are off.
          const neededBy = loaderData.modules
            .filter((o) => o.dependsOn.includes(m.id) && isOn(o.id))
            .map((o) => o.title)
          const missing = m.dependsOn.filter((d) => !isOn(d))
          const locked =
            (on && neededBy.length > 0) || (!on && missing.length > 0)
          const hint = [
            m.description,
            m.dependsOn.length ? `Needs ${m.dependsOn.join(", ")}.` : "",
            on && neededBy.length ? `${neededBy.join(", ")} needs it.` : "",
          ]
            .filter(Boolean)
            .join(" ")
          return (
            <Row
              key={m.id}
              label={`${m.title} · app/modules/${m.id}`}
              hint={hint}
            >
              <Switch
                checked={on}
                disabled={locked}
                onCheckedChange={(v) =>
                  save(["modules", m.id], v, {
                    ...config,
                    modules: { ...config.modules, [m.id]: v },
                  })
                }
                aria-label={m.title}
              />
            </Row>
          )
        })}
      </Section>

      <Section
        title="Auth"
        description="OAuth buttons also need their keys in Credentials."
      >
        <Row
          label="Allow sign-ups"
          hint="Off = invite-only / private beta. Enforced on the server too."
        >
          <Switch
            checked={config.modules.auth.signup}
            onCheckedChange={(v) =>
              save(["modules", "auth", "signup"], v, {
                ...config,
                modules: {
                  ...config.modules,
                  auth: { ...config.modules.auth, signup: v },
                },
              })
            }
            aria-label="Allow sign-ups"
          />
        </Row>
        {providers.map((p) => {
          const on = config.modules.auth.providers.includes(p.id)
          return (
            <Row key={p.id} label={`${p.label} sign-in`}>
              <Checkbox
                checked={on}
                onCheckedChange={(v) => {
                  const list = toggle(
                    config.modules.auth.providers,
                    p.id,
                    v === true
                  )
                  void save(["modules", "auth", "providers"], list, {
                    ...config,
                    modules: {
                      ...config.modules,
                      auth: { ...config.modules.auth, providers: list },
                    },
                  })
                }}
                aria-label={p.label}
              />
            </Row>
          )
        })}
      </Section>

      <Section
        title="Runtime"
        description="How the app and /api run. Website, blog and docs are static either way."
      >
        <Row
          label="Mode"
          hint='"spa": static + functions. "ssr": the server renders /app too.'
        >
          <Select
            value={config.mode}
            onValueChange={(v) =>
              save(["mode"], v, { ...config, mode: v as typeof config.mode })
            }
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="spa">spa</SelectItem>
              <SelectItem value="ssr">ssr</SelectItem>
            </SelectContent>
          </Select>
        </Row>
        <Row
          label="Deploy target"
          hint={
            config.mode === "spa" && config.target === "node"
              ? 'Target "node" needs mode "ssr". Use netlify or cloudflare for spa.'
              : config.mode === "ssr" && config.target === "netlify"
                ? 'Netlify packaging is for mode "spa". Use node or cloudflare for ssr.'
                : "Where `bun run build` packages for. See Docs → Deployment."
          }
        >
          <Select
            value={config.target}
            onValueChange={(v) =>
              save(["target"], v, {
                ...config,
                target: v as typeof config.target,
              })
            }
          >
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="netlify">netlify</SelectItem>
              <SelectItem value="cloudflare">cloudflare</SelectItem>
              <SelectItem value="node">node</SelectItem>
            </SelectContent>
          </Select>
        </Row>
      </Section>

      <Section
        title="Billing"
        description="Per space. Keys and product ids go in Credentials."
      >
        <Row
          label="Provider"
          hint="Polar and Paddle are merchants of record (they handle tax/VAT). With Stripe, you are."
        >
          <Select
            value={config.billing.provider || "off"}
            onValueChange={(v) => {
              const value =
                v === "off" ? false : (v as "polar" | "stripe" | "paddle")
              void save(["billing", "provider"], value, {
                ...config,
                billing: { ...config.billing, provider: value },
              })
            }}
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="polar">polar</SelectItem>
              <SelectItem value="stripe">stripe</SelectItem>
              <SelectItem value="paddle">paddle</SelectItem>
              <SelectItem value="off">off</SelectItem>
            </SelectContent>
          </Select>
        </Row>
        <Row
          label="Plans"
          hint="Edit names, prices and features in grmlin.config.ts → billing.plans."
        >
          <span className="text-xs text-muted-foreground">
            {config.billing.plans.map((p) => p.name).join(" · ")}
          </span>
        </Row>
      </Section>

      <Section
        title="Website tools"
        description="Each also needs its id in Credentials. Listed but no id = off."
      >
        <Row label="Contact form (Formspree)">
          <Switch
            checked={config.integrations.forms === "formspree"}
            onCheckedChange={(v) => {
              const value = v ? "formspree" : false
              void save(["integrations", "forms"], value, {
                ...config,
                integrations: { ...config.integrations, forms: value },
              })
            }}
            aria-label="Formspree"
          />
        </Row>
        {chatTools.map((t) => (
          <Row key={t.id} label={t.label}>
            <Switch
              checked={config.integrations.chat.includes(t.id)}
              onCheckedChange={(v) => {
                const list = toggle(config.integrations.chat, t.id, v)
                void save(["integrations", "chat"], list, {
                  ...config,
                  integrations: { ...config.integrations, chat: list },
                })
              }}
              aria-label={t.label}
            />
          </Row>
        ))}
        {analyticsTools.map((t) => (
          <Row
            key={t.id}
            label={t.label}
            hint="Loads in production builds only."
          >
            <Switch
              checked={config.integrations.analytics.includes(t.id)}
              onCheckedChange={(v) => {
                const list = toggle(config.integrations.analytics, t.id, v)
                void save(["integrations", "analytics"], list, {
                  ...config,
                  integrations: { ...config.integrations, analytics: list },
                })
              }}
              aria-label={t.label}
            />
          </Row>
        ))}
        <Row
          label="Error reporting (Sentry)"
          hint="Server and browser errors. Needs SENTRY_DSN / PUBLIC_SENTRY_DSN."
        >
          <Switch
            checked={config.integrations.errors === "sentry"}
            onCheckedChange={(v) => {
              const value = v ? "sentry" : false
              void save(["integrations", "errors"], value, {
                ...config,
                integrations: { ...config.integrations, errors: value },
              })
            }}
            aria-label="Sentry"
          />
        </Row>
      </Section>
    </StudioPage>
  )
}
