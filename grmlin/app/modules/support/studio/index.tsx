// Studio → Support: every space's tickets. Open ones need you.
import { Link, useNavigate, useSearchParams } from "react-router"

import { StudioPage } from "~/features/studio/components/studio-page-layout"
import { Section, SectionEmpty } from "~ui/shared/shared-section-card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~ui/primitives/table"
import { Tabs, TabsList, TabsTrigger } from "~ui/primitives/tabs"

import { studioSupportApi } from "../support-api"
import { TicketStatusBadge } from "../components/support-status-badge"
import type { TicketStatus } from "../support-ticket-model"

import type { Route } from "./+types/index"

export const meta = () => [{ title: "Support · Studio" }]

const VIEWS = {
  open: { label: "Needs you", statuses: ["open"] },
  waiting: { label: "Waiting", statuses: ["waiting"] },
  closed: { label: "Closed", statuses: ["closed"] },
  all: { label: "All", statuses: [] },
} satisfies Record<string, { label: string; statuses: TicketStatus[] }>
type View = keyof typeof VIEWS

const viewOf = (v: string | null): View =>
  v && v in VIEWS ? (v as View) : "open"

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const view = viewOf(new URL(request.url).searchParams.get("view"))
  return { view, tickets: await studioSupportApi.list(VIEWS[view].statuses) }
}

export default function StudioSupport({ loaderData }: Route.ComponentProps) {
  const { view, tickets } = loaderData
  const [, setParams] = useSearchParams()
  const navigate = useNavigate()
  return (
    <StudioPage
      title="Support"
      description="Tickets from every space. Reply here; they get it by email and in their space."
    >
      <Section
        flush
        toolbar={
          <Tabs value={view} onValueChange={(v) => setParams({ view: v })}>
            <TabsList>
              {(Object.keys(VIEWS) as View[]).map((v) => (
                <TabsTrigger key={v} value={v}>
                  {VIEWS[v].label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        }
      >
        {tickets.length === 0 ? (
          <SectionEmpty
            title={view === "open" ? "Nothing needs you" : "No tickets here"}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket</TableHead>
                <TableHead>Space</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last message</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets.map((t) => (
                <TableRow
                  key={t.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/studio/support/${t.id}`)}
                >
                  <TableCell>
                    <Link
                      to={`/studio/support/${t.id}`}
                      className="font-medium hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="mr-2 font-mono text-xs text-muted-foreground">
                        #{t.number}
                      </span>
                      {t.subject}
                    </Link>
                    <div className="text-muted-foreground">
                      {t.createdByName ?? t.createdByEmail ?? "—"}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {t.space?.name ?? "—"}
                  </TableCell>
                  <TableCell>
                    <TicketStatusBadge status={t.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground tabular-nums">
                    {new Date(t.lastMessageAt).toLocaleString()}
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
