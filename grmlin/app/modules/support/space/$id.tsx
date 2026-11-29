// /space/<slug>/support/:id: one ticket's conversation.
import { ArrowLeftIcon } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"

import { DetailColumns, PageBody, PageHeader } from "~/shell/shell-page-header"
import { useSpace } from "~/features/space/space-current"
import { attempt } from "~/lib/attempt"
import { spacePath } from "~grmcore/modules/areas"
import { Button } from "~ui/primitives/button"
import {
  Section,
  SectionContent,
  SectionRow,
} from "~ui/shared/shared-section-card"

import { supportApi, type Thread } from "../support-api"
import {
  Conversation,
  ReplyBox,
} from "../components/support-conversation-thread"
import { TicketStatusBadge } from "../components/support-status-badge"

import type { Route } from "./+types/$id"

export const meta = () => [
  { title: "Support ticket" },
  { name: "robots", content: "noindex" },
]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  return { thread: await supportApi(params.slug).get(params.id) }
}

export default function TicketPage({ loaderData }: Route.ComponentProps) {
  const { workspace, can } = useSpace()
  const [{ ticket, messages }, setThread] = useState<Thread>(loaderData.thread)
  const support = supportApi(workspace.slug)
  const closed = ticket.status === "closed"

  return (
    <>
      <PageHeader
        title={ticket.subject}
        crumb="Ticket"
        description={`#${ticket.number} · opened by ${ticket.createdByName ?? "someone"}`}
        actions={
          <Button
            variant="outline"
            size="sm"
            render={<Link to={spacePath(workspace.slug, "support")} />}
            nativeButton={false}
          >
            <ArrowLeftIcon /> All tickets
          </Button>
        }
      />
      <PageBody>
        <DetailColumns
          main={
            <Section title="Conversation">
              <SectionContent className="gap-6">
                <Conversation messages={messages} mine="customer" />
                {can("ticket:create") && (
                  <ReplyBox
                    placeholder={
                      closed ? "Reply to reopen it…" : "Write a reply…"
                    }
                    onSend={async (body) =>
                      setThread(await support.reply(ticket.id, body))
                    }
                    extra={
                      <Button
                        type="button"
                        variant="outline"
                        onClick={async () => {
                          const t = await attempt(() =>
                            support.setStatus(
                              ticket.id,
                              closed ? "open" : "closed"
                            )
                          )
                          if (t) setThread({ ticket: t, messages })
                        }}
                      >
                        {closed ? "Reopen" : "Close ticket"}
                      </Button>
                    }
                  />
                )}
              </SectionContent>
            </Section>
          }
          side={
            <Section
              title="Ticket"
              actions={<TicketStatusBadge status={ticket.status} />}
            >
              <SectionRow label="Number">#{ticket.number}</SectionRow>
              <SectionRow label="Opened by">
                {ticket.createdByName ?? "someone"}
              </SectionRow>
              <SectionRow label="Opened">
                {new Date(ticket.createdAt).toLocaleString()}
              </SectionRow>
            </Section>
          }
        />
      </PageBody>
    </>
  )
}
