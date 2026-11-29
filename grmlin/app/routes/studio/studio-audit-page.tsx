// Studio → Audit log: admin actions, changes to spaces' people, and
// everything done while "logged in as" someone. Newest first.
import { EyeIcon } from "lucide-react"
import { Link } from "react-router"

import { Badge } from "~ui/primitives/badge"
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
import { SearchField } from "~/shell/shell-list-search-field"
import { StudioPage } from "~/features/studio/components/studio-page-layout"
import { api } from "~/lib/api"

import type { Route } from "./+types/studio-audit-page"

type Entry = {
  id: string
  at: string
  actorId: string | null
  actorEmail: string | null
  impersonatorId: string | null
  impersonatorEmail: string | null
  spaceId: string | null
  spaceSlug: string | null
  action: string
  target: string | null
  details: Record<string, unknown> | null
  ip: string | null
}

export const meta = () => [{ title: "Audit log · Studio" }]

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const params = new URL(request.url).searchParams
  const q = params.get("q") ?? ""
  const before = params.get("before") ?? ""
  const query = new URLSearchParams()
  if (q) query.set("q", q)
  if (before) query.set("before", before)
  return {
    q,
    before,
    entries: await api<Entry[]>(`/api/admin/audit?${query}`),
  }
}

const PAGE = 50

export default function StudioAudit({ loaderData }: Route.ComponentProps) {
  const { entries, q, before } = loaderData
  const last = entries.at(-1)
  const older =
    entries.length === PAGE && last
      ? `?${new URLSearchParams({ ...(q ? { q } : {}), before: last.id })}`
      : null

  return (
    <StudioPage
      title="Audit log"
      description="Admin actions, changes to who's in a space, and everything done while logged in as someone."
    >
      <Section
        flush
        toolbar={<SearchField placeholder="Search action, email or target…" />}
        footer={
          before || older ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                render={<Link to={q ? `?q=${encodeURIComponent(q)}` : "?"} />}
                nativeButton={false}
                disabled={!before}
              >
                Newest
              </Button>
              {older && (
                <Button
                  variant="outline"
                  size="sm"
                  render={<Link to={older} />}
                  nativeButton={false}
                >
                  Older
                </Button>
              )}
            </>
          ) : undefined
        }
      >
        {entries.length === 0 ? (
          <SectionEmpty
            title={q ? `Nothing matches "${q}"` : "Nothing yet"}
            description="Studio actions and changes to a space's people show up here."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>By</TableHead>
                <TableHead>Space</TableHead>
                <TableHead>Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="text-muted-foreground tabular-nums">
                    {new Date(e.at).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <code className="font-medium">{e.action}</code>
                    {e.target && (
                      <div className="max-w-xs truncate text-muted-foreground">
                        {e.target}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div>{e.actorEmail ?? "system"}</div>
                    {e.impersonatorEmail && (
                      <div className="inline-flex items-center gap-1 text-warning-text">
                        <EyeIcon className="size-3" /> by {e.impersonatorEmail}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {e.spaceSlug ? (
                      <Badge variant="secondary" className="font-mono">
                        {e.spaceSlug}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="max-w-xs truncate font-mono text-xs text-muted-foreground">
                    {e.details ? JSON.stringify(e.details) : ""}
                    {e.ip && <div>{e.ip}</div>}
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
