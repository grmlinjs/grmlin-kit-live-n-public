import { Link } from "react-router"

import { Button } from "~ui/primitives/button"
import {
  Section,
  SectionEmpty,
  SectionRow,
} from "~ui/shared/shared-section-card"
import { StatusBadge } from "~ui/shared/shared-status-badge"
import { StudioPage } from "~/features/studio/components/studio-page-layout"
import { api } from "~/lib/api"

import type { Route } from "./+types/studio-home-page"

type Stats = {
  /** Tiles from the modules (their front door's studioStats). */
  modules: { label: string; value: number; href?: string }[]
  users: number
  newUsers7d: number
  newUsers30d: number
  workspaces: number
  guests: number
  paidWorkspaces: number
  recent: {
    id: string
    name: string
    email: string
    createdAt: string
    emailVerified: boolean
  }[]
}

export async function clientLoader() {
  return api<Stats>("/api/admin/stats")
}

export default function StudioOverview({
  loaderData: s,
}: Route.ComponentProps) {
  const tiles = [
    { label: "Users", n: s.users, href: "/studio/users" },
    { label: "New this week", n: s.newUsers7d, href: "/studio/users" },
    { label: "New this month", n: s.newUsers30d, href: "/studio/users" },
    { label: "Tenants", n: s.workspaces, href: "/studio/tenants" },
    { label: "Paying tenants", n: s.paidWorkspaces, href: "/studio/tenants" },
    { label: "Tenants' guests", n: s.guests, href: "/studio/tenants" },
    ...s.modules.map((m) => ({
      label: m.label,
      n: m.value,
      href: m.href ?? "/studio",
    })),
  ]
  return (
    <StudioPage title="Overview" description="How your SaaS is doing.">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map((t) => (
          <Link
            key={t.label}
            to={t.href}
            className="flex flex-col gap-1 rounded-lg bg-card px-4 py-3 shadow-sm transition-shadow hover:shadow-md"
          >
            <span className="text-sm text-muted-foreground">{t.label}</span>
            <span className="text-2xl font-medium tabular-nums">{t.n}</span>
          </Link>
        ))}
      </div>
      <Section
        title="Latest sign-ups"
        actions={
          <Button
            variant="outline"
            size="sm"
            render={<Link to="/studio/users" />}
            nativeButton={false}
          >
            All users
          </Button>
        }
      >
        {s.recent.length === 0 && <SectionEmpty title="No users yet" />}
        {s.recent.map((u) => (
          <SectionRow key={u.id} label={u.name} hint={u.email}>
            {!u.emailVerified && (
              <StatusBadge tone="orange">Unverified</StatusBadge>
            )}
            <span className="tabular-nums">
              {new Date(u.createdAt).toLocaleDateString()}
            </span>
          </SectionRow>
        ))}
      </Section>
    </StudioPage>
  )
}
