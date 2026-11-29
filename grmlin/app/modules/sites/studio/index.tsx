// Studio → Sites: every space's sites in one list (a module's Studio page).
import { ExternalLinkIcon } from "lucide-react"

import { Button } from "~ui/primitives/button"
import { Section, SectionEmpty } from "~ui/shared/shared-section-card"
import { StatusBadge } from "~ui/shared/shared-status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~ui/primitives/table"
import { publicConfig } from "~/config/public"
import { StudioPage } from "~/features/studio/components/studio-page-layout"
import { api } from "~/lib/api"

import { siteUrl } from "../sites-api"
import { SITE_TYPES, type SiteType } from "../sites-site-model"

import type { Route } from "./+types/index"

type Row = {
  id: string
  slug: string
  type: SiteType
  published: boolean
  createdAt: string
  space: string | null
  spaceSlug: string | null
}

export const meta = () => [{ title: "Sites · Studio" }]

export async function clientLoader() {
  return api<Row[]>("/api/studio/sites")
}

export default function StudioSites({
  loaderData: rows,
}: Route.ComponentProps) {
  return (
    <StudioPage
      title="Sites"
      description={`Every space's pages on ${publicConfig.domain} subdomains.`}
    >
      <Section flush>
        {rows.length === 0 ? (
          <SectionEmpty
            title="No sites yet"
            description="Spaces make them under Sites in their app."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Address</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Space</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>
                  <span className="sr-only">Visit</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">
                    {s.slug}.{publicConfig.domain}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {SITE_TYPES[s.type]?.label ?? s.type}
                  </TableCell>
                  <TableCell>
                    {s.published ? (
                      <StatusBadge tone="green">Live</StatusBadge>
                    ) : (
                      <StatusBadge tone="grey">Draft</StatusBadge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div>{s.space ?? "—"}</div>
                    {s.spaceSlug && (
                      <div className="font-mono text-xs text-muted-foreground">
                        {s.spaceSlug}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground tabular-nums">
                    {new Date(s.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {s.published && (
                      <Button
                        variant="ghost"
                        size="sm"
                        render={
                          <a
                            href={siteUrl(s.slug, publicConfig.domain)}
                            target="_blank"
                            rel="noreferrer"
                          />
                        }
                        nativeButton={false}
                      >
                        Visit <ExternalLinkIcon />
                      </Button>
                    )}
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
