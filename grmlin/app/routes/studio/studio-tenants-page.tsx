import { ExternalLinkIcon } from "lucide-react"

import { Button } from "~ui/primitives/button"
import { Section, SectionEmpty } from "~ui/shared/shared-section-card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~ui/primitives/table"
import { publicConfig } from "~/config/public"
import { SearchField } from "~/shell/shell-list-search-field"
import { SubscriptionStatus } from "~/features/billing/components/billing-subscription-badge"
import { StudioPage } from "~/features/studio/components/studio-page-layout"
import { api } from "~/lib/api"

import type { Route } from "./+types/studio-tenants-page"

type Tenant = {
  id: string
  name: string
  slug: string
  createdAt: string
  team: number
  guests: number
  owner: string | null
  plan: string
  /** The subscription's status, null on the free plan. */
  status: string | null
}

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const q = new URL(request.url).searchParams.get("q") ?? ""
  const tenants = await api<Tenant[]>(
    `/api/admin/workspaces${q ? `?q=${encodeURIComponent(q)}` : ""}`
  )
  return { tenants, q }
}

const planName = (id: string) =>
  publicConfig.billing.plans.find((p) => p.id === id)?.name ?? id

export default function StudioTenants({ loaderData }: Route.ComponentProps) {
  const { tenants, q } = loaderData
  return (
    <StudioPage
      title="Tenants"
      description="Every space on your platform, with its team, guests and plan."
    >
      <Section
        flush
        toolbar={<SearchField placeholder="Search by name or address…" />}
      >
        {tenants.length === 0 ? (
          <SectionEmpty
            title={q ? `No spaces match "${q}"` : "No spaces yet"}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Space</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead className="text-right">Team</TableHead>
                <TableHead className="text-right">Guests</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>
                  <span className="sr-only">Portal</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tenants.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>
                    <div className="font-medium">{t.name}</div>
                    <div className="font-mono text-xs text-muted-foreground">
                      {t.slug}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {t.owner ?? "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span>{planName(t.plan)}</span>
                      {t.status && <SubscriptionStatus status={t.status} />}
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {t.team}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {t.guests}
                  </TableCell>
                  <TableCell className="text-muted-foreground tabular-nums">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      render={
                        <a
                          href={`/portal/${t.slug}/login`}
                          target="_blank"
                          rel="noreferrer"
                        />
                      }
                      nativeButton={false}
                    >
                      Portal <ExternalLinkIcon />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Section>
    </StudioPage>
  )
}
