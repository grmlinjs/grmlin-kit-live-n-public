// /space/<slug>/support: the space's tickets, and "New ticket".
import { LifeBuoyIcon, PlusIcon } from "lucide-react"
import { useState } from "react"
import { Link, useNavigate } from "react-router"

import { PageBody, PageHeader } from "~/shell/shell-page-header"
import { useSpace } from "~/features/space/space-current"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { TextField } from "~/shared/forms/shared-forms-text-field"
import { spacePath } from "~grmcore/modules/areas"
import { Button } from "~ui/primitives/button"
import { Section, SectionEmpty } from "~ui/shared/shared-section-card"
import { StatusBadge } from "~ui/shared/shared-status-badge"
import { Field, FieldLabel } from "~ui/primitives/field"
import {
  SharedDialogBody,
  SharedDialogHeading,
} from "~ui/shared/shared-dialog-layout"
import { SharedFullscreenDialog } from "~ui/shared/shared-fullscreen-dialog"
import { Textarea } from "~ui/primitives/textarea"

import { supportApi } from "../support-api"
import { TicketStatusBadge } from "../components/support-status-badge"

import type { Route } from "./+types/index"

export const meta = () => [
  { title: "Support" },
  { name: "robots", content: "noindex" },
]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  return { tickets: await supportApi(params.slug).list() }
}

export default function SupportPage({ loaderData }: Route.ComponentProps) {
  const { tickets } = loaderData
  const { workspace, can } = useSpace()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  return (
    <>
      <PageHeader
        title="Support"
        description="Ask us anything. We answer here and by email."
        actions={
          can("ticket:create") && (
            <Button onClick={() => (setError(undefined), setOpen(true))}>
              <PlusIcon /> New ticket
            </Button>
          )
        }
      />
      <PageBody>
        <Section title="Tickets" flush>
          {tickets.length === 0 ? (
            <SectionEmpty
              icon={<LifeBuoyIcon />}
              title="No tickets yet"
              description="Stuck on something? Open one and we'll answer here and by email."
            />
          ) : (
            <ul className="divide-y">
              {tickets.map((t) => (
                <li key={t.id}>
                  <Link
                    to={spacePath(workspace.slug, "support", t.id)}
                    className="flex flex-wrap items-center gap-3 px-6 py-3 text-sm transition-colors hover:bg-muted/50"
                  >
                    <span className="font-mono text-xs text-muted-foreground">
                      #{t.number}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {t.subject}
                    </span>
                    {t.lastFromStaff && t.status !== "closed" && (
                      <StatusBadge tone="green">New reply</StatusBadge>
                    )}
                    <TicketStatusBadge status={t.status} />
                    <span className="w-24 text-right text-muted-foreground tabular-nums">
                      {new Date(t.lastMessageAt).toLocaleDateString()}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </PageBody>

      <SharedFullscreenDialog
        open={open}
        onOpenChange={setOpen}
        trigger={<span />}
        triggerClassName="hidden"
        historyKey="newTicket"
      >
        <SharedDialogBody>
          <SharedDialogHeading
            title="New ticket"
            description="Tell us what's going on. You'll get our reply by email too."
          />
          <form
            className="flex flex-col gap-5"
            onSubmit={async (e) => {
              e.preventDefault()
              const form = new FormData(e.currentTarget)
              setBusy(true)
              try {
                const t = await supportApi(workspace.slug).open({
                  subject: String(form.get("subject")),
                  body: String(form.get("body")),
                })
                // Replace the dialog's history entry (closing it would go back).
                navigate(spacePath(workspace.slug, "support", t.id), {
                  replace: true,
                })
              } catch (err) {
                setError((err as Error).message)
              } finally {
                setBusy(false)
              }
            }}
          >
            <FormAlert result={error ? { error } : undefined} />
            <TextField
              id="ticket-subject"
              name="subject"
              label="Subject"
              placeholder="e.g. Can't publish my site"
              required
            />
            <Field>
              <FieldLabel htmlFor="ticket-body">Message</FieldLabel>
              <Textarea id="ticket-body" name="body" rows={8} required />
            </Field>
            <Button type="submit" disabled={busy}>
              Send
            </Button>
          </form>
        </SharedDialogBody>
      </SharedFullscreenDialog>
    </>
  )
}
