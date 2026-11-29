// Studio → Support → a ticket: reply, set the status, look at it as them.
import { ArrowLeftIcon, EyeIcon } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"
import { toast } from "sonner"

import { authClient } from "~/features/auth/auth-client"
import { attempt } from "~/lib/attempt"
import { StudioPage } from "~/features/studio/components/studio-page-layout"
import { Button } from "~ui/primitives/button"
import {
  Section,
  SectionContent,
  SectionRow,
} from "~ui/shared/shared-section-card"
import { DetailColumns } from "~/shell/shell-page-header"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~ui/primitives/select"

import { studioSupportApi, type Thread } from "../support-api"
import {
  Conversation,
  ReplyBox,
} from "../components/support-conversation-thread"
import { TicketStatusBadge } from "../components/support-status-badge"
import { STATUSES, type TicketStatus } from "../support-ticket-model"

import type { Route } from "./+types/$id"

export const meta = () => [{ title: "Ticket · Studio" }]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  return { thread: await studioSupportApi.get(params.id) }
}

export default function StudioTicket({ loaderData }: Route.ComponentProps) {
  const [{ ticket, messages }, setThread] = useState<Thread>(loaderData.thread)
  // After your reply the ticket usually waits on them.
  const [after, setAfter] = useState<TicketStatus>("waiting")
  const space = ticket.space!

  return (
    <StudioPage
      title={`#${ticket.number} ${ticket.subject}`}
      description={`${space.name} · ${ticket.createdByName ?? ticket.createdByEmail ?? ""}`}
      actions={
        <Button
          variant="outline"
          size="sm"
          render={<Link to="/studio/support" />}
          nativeButton={false}
        >
          <ArrowLeftIcon /> Inbox
        </Button>
      }
    >
      <DetailColumns
        main={
          <Section title="Conversation">
            <SectionContent className="gap-6">
              <Conversation messages={messages} mine="staff" />
              <ReplyBox
                placeholder={`Reply to ${ticket.createdByName ?? "them"}…`}
                onSend={async (body) =>
                  setThread(
                    await studioSupportApi.reply(ticket.id, body, after)
                  )
                }
                extra={
                  <Select
                    value={after}
                    onValueChange={(s) => setAfter(s as TicketStatus)}
                  >
                    <SelectTrigger className="w-44" aria-label="Then">
                      <SelectValue>
                        {after === "waiting"
                          ? "Then: waiting on them"
                          : after === "closed"
                            ? "Then: close"
                            : "Then: keep open"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="waiting">
                        Then: waiting on them
                      </SelectItem>
                      <SelectItem value="closed">Then: close</SelectItem>
                      <SelectItem value="open">Then: keep open</SelectItem>
                    </SelectContent>
                  </Select>
                }
              />
            </SectionContent>
          </Section>
        }
        side={
          <Section
            title="Ticket"
            actions={<TicketStatusBadge status={ticket.status} />}
          >
            <SectionRow label="Status">
              <Select
                value={ticket.status}
                onValueChange={async (s) => {
                  const t = await attempt(() =>
                    studioSupportApi.setStatus(ticket.id, s as TicketStatus)
                  )
                  if (t) setThread({ ticket: { ...t, space }, messages })
                }}
              >
                <SelectTrigger className="w-36" aria-label="Status">
                  <SelectValue>{STATUSES[ticket.status].label}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(STATUSES) as TicketStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUSES[s].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </SectionRow>
            <SectionRow label="Space" hint={`/${space.slug}`}>
              {space.name}
            </SectionRow>
            <SectionRow label="From" hint={ticket.createdByEmail ?? undefined}>
              {ticket.createdByName ?? "—"}
            </SectionRow>
            <SectionRow label="Opened">
              {new Date(ticket.createdAt).toLocaleString()}
            </SectionRow>
            {ticket.createdBy && (
              <SectionContent>
                <LogInAs userId={ticket.createdBy} />
              </SectionContent>
            )}
          </Section>
        }
      />
    </StudioPage>
  )
}

/** "Log in as" the person who asked (audited), to see what they see. */
function LogInAs({ userId }: { userId: string }) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        // By account id, never by email search (that matches "bob@" for "b@").
        const { error } = await authClient().admin.impersonateUser({ userId })
        if (error)
          return void toast.error(
            error.status === 404
              ? "That account doesn't exist any more"
              : (error.message ?? "Couldn't log in as them")
          )
        window.location.assign("/space")
      }}
    >
      <EyeIcon /> Log in as them
    </Button>
  )
}
