import { ArrowRightIcon } from "lucide-react"
import { Link } from "react-router"

import { Badge } from "~ui/primitives/badge"
import { Button } from "~ui/primitives/button"
import {
  studio,
  type ContentList,
  type StudioState,
} from "~/features/studio/studio-api"
import { Row } from "~/features/studio/components/studio-row-item"
import { Section } from "~/features/studio/components/studio-section-card"
import { StatusDot } from "~/features/studio/components/studio-status-dot"
import { StudioPage } from "~/features/studio/components/studio-page-layout"

import type { Route } from "./+types/studio-project-page"

export async function clientLoader() {
  const [state, content] = await Promise.all([
    studio<StudioState>("/state"),
    studio<ContentList>("/content"),
  ])
  return { state, content }
}

export default function StudioProject({ loaderData }: Route.ComponentProps) {
  const { state, content } = loaderData
  const { config, env } = state
  const on = (k: string) => env[k]?.set
  const count = (c: string) =>
    content.entries.filter((e) => e.collection === c).length
  const appOn = config.modules.app

  const checks = [
    {
      label: "Database connected",
      ok: on("DATABASE_URL"),
      hint: state.neon
        ? `Neon branch: ${state.neon.branch}`
        : "Run `neon checkout dev` or add DATABASE_URL",
      required: appOn,
      href: "/studio/database",
    },
    {
      label: "Auth secret",
      ok: state.hasAuthSecret,
      hint: "32+ random characters",
      required: appOn,
      href: "/studio/credentials",
    },
    {
      label: "Email delivery",
      ok: on("RESEND_API_KEY"),
      hint: on("RESEND_API_KEY")
        ? "Resend"
        : "Printing to the terminal (fine for dev)",
      warn: true,
      href: "/studio/credentials",
    },
    {
      label: "Contact form",
      ok: on("PUBLIC_FORMSPREE_FORM_ID"),
      hint: "Formspree, or an email button",
      warn: true,
      href: "/studio/credentials",
    },
    {
      label: "Analytics",
      ok: config.integrations.analytics.some(
        (a) =>
          ({
            umami: on("PUBLIC_UMAMI_WEBSITE_ID"),
            plausible: on("PUBLIC_PLAUSIBLE_DOMAIN"),
            ga4: on("PUBLIC_GA_MEASUREMENT_ID"),
          })[a]
      ),
      hint: "Production builds only",
      warn: true,
      href: "/studio/credentials",
    },
  ]

  return (
    <StudioPage
      title="Project setup"
      description={`${config.name} · ${config.domain} · mode "${config.mode}" · target "${config.target}" · dev only`}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Blog posts",
            n: count("blog"),
            href: "/studio/content?c=blog",
          },
          {
            label: "Changelog entries",
            n: count("changelog"),
            href: "/studio/content?c=changelog",
          },
          {
            label: "Docs pages",
            n: count("docs"),
            href: "/studio/content?c=docs",
          },
          {
            label: "Legal pages",
            n: count("legal"),
            href: "/studio/content?c=legal",
          },
        ].map((s) => (
          <Link
            key={s.label}
            to={s.href}
            className="rounded-lg bg-card p-5 shadow-sm transition-colors hover:shadow-md"
          >
            <div className="text-2xl font-medium tabular-nums">{s.n}</div>
            <div className="text-sm text-muted-foreground">{s.label}</div>
          </Link>
        ))}
      </div>

      <Section title="Setup" description="What's configured in this project.">
        {checks.map((c) => (
          <Row
            key={c.label}
            label={
              <span className="flex items-center gap-2">
                <StatusDot ok={Boolean(c.ok)} warn={c.warn} />
                {c.label}
                {c.required && !c.ok && (
                  <Badge variant="destructive">needed</Badge>
                )}
              </span>
            }
            hint={c.hint}
          >
            <Button
              variant="ghost"
              size="sm"
              render={<Link to={c.href} />}
              nativeButton={false}
            >
              Open <ArrowRightIcon />
            </Button>
          </Row>
        ))}
      </Section>

      <Section
        title="Modules"
        description="Switch them in Modules; changes apply on reload."
      >
        <div className="flex flex-wrap gap-2 px-5 py-4">
          {(["website", "blog", "docs", "app"] as const).map((m) => (
            <Badge key={m} variant={config.modules[m] ? "default" : "outline"}>
              {m} {config.modules[m] ? "on" : "off"}
            </Badge>
          ))}
          {[
            ...config.integrations.chat,
            ...config.integrations.analytics,
            ...(config.integrations.forms ? [config.integrations.forms] : []),
          ].map((i) => (
            <Badge key={i} variant="secondary">
              {i}
            </Badge>
          ))}
        </div>
      </Section>
    </StudioPage>
  )
}
