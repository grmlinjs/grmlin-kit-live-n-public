// Studio → Waitlist: who's waiting, a CSV of them, and "we're open" emails.
import { DownloadIcon, MailIcon, Trash2Icon } from "lucide-react"
import { Link, useRevalidator } from "react-router"

import { publicConfig } from "~/config/public"
import { StudioPage } from "~/features/studio/components/studio-page-layout"
import { SearchField } from "~/shell/shell-list-search-field"
import { Button } from "~ui/primitives/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~ui/primitives/table"
import { useConfirm } from "~ui/shared/shared-confirm-dialog"
import { useSaveFeedback } from "~ui/shared/shared-save-feedback"
import { Section, SectionEmpty } from "~ui/shared/shared-section-card"
import { StatusBadge } from "~ui/shared/shared-status-badge"

import { studioWaitlistApi } from "../waitlist-api"
import { INVITE_BATCH, type Entry } from "../waitlist-entry-model"

import type { Route } from "./+types/index"

export const meta = () => [{ title: "Waitlist · Studio" }]

const PAGE = 50

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const params = new URL(request.url).searchParams
  const q = params.get("q") ?? ""
  const before = params.get("before") ?? ""
  return { q, before, ...(await studioWaitlistApi.list(q, before)) }
}

function Status({ entry }: { entry: Entry }) {
  if (entry.invitedAt)
    return <StatusBadge tone="green">Emailed: open</StatusBadge>
  if (entry.confirmedAt) return <StatusBadge tone="blue">Waiting</StatusBadge>
  return <StatusBadge tone="grey">Not confirmed</StatusBadge>
}

export default function StudioWaitlist({ loaderData }: Route.ComponentProps) {
  const { entries, counts, q, before } = loaderData
  const confirm = useConfirm()
  const save = useSaveFeedback()
  const { revalidate } = useRevalidator()
  const last = entries.at(-1)
  const older =
    entries.length === PAGE && last
      ? `?${new URLSearchParams({ ...(q ? { q } : {}), before: last.id })}`
      : null

  async function invite() {
    // Shown, not hidden, while sign-ups are closed: clicking says why (rule 23).
    if (!publicConfig.auth.signup) {
      await confirm({
        title: "Open sign-ups first",
        description:
          'The email says "create your account", but sign-ups are closed, so the link would lead nowhere. Set grmlin.config.ts → modules.auth.signup to true, deploy, then send.',
        confirmText: "OK",
        cancelText: "Close",
      })
      return
    }
    if (!counts.waiting) {
      await confirm({
        title: "Nobody is waiting",
        description:
          "Everyone who confirmed has had the email already. People who haven't confirmed their address never get it.",
        confirmText: "OK",
        cancelText: "Close",
      })
      return
    }
    const batch = Math.min(INVITE_BATCH, counts.waiting)
    if (
      !(await confirm({
        title: `Email ${batch} ${batch === 1 ? "person" : "people"}: we're open?`,
        description: `The ${batch} who joined first get "We're open, create your account". Each person gets it once, ever. ${counts.waiting - batch > 0 ? `Click again for the next ${INVITE_BATCH}; ${counts.waiting - batch} more after these.` : "That's everyone."}`,
        confirmText: "Send",
      }))
    )
      return
    await save(async () => {
      const r = await studioWaitlistApi.invite()
      revalidate()
      if (r.failed.length)
        return {
          warning: `Sent ${r.sent}. ${r.failed.length} didn't go (${r.failed.slice(0, 3).join(", ")}…): click again to retry them.`,
        }
    })
  }

  async function remove(entry: Entry) {
    if (
      !(await confirm({
        title: `Remove ${entry.email}?`,
        description:
          "For someone who asked to be taken off. Their email is deleted from the list.",
        destructive: true,
        confirmText: "Remove",
      }))
    )
      return
    await save(async () => {
      await studioWaitlistApi.remove(entry.id)
      revalidate()
    })
  }

  return (
    <StudioPage
      title="Waitlist"
      description={`${counts.confirmed} confirmed of ${counts.total} who joined · ${counts.waiting} not emailed "we're open" yet.`}
      actions={
        <>
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={studioWaitlistApi.EXPORT_URL} download />}
          >
            <DownloadIcon className="shrink-0" /> Download CSV
          </Button>
          <Button onClick={invite}>
            <MailIcon className="shrink-0" /> Email the next {INVITE_BATCH}
          </Button>
        </>
      }
    >
      <Section
        flush
        toolbar={<SearchField placeholder="Search by email…" />}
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
            title={q ? `Nobody matches "${q}"` : "Nobody yet"}
            description="People who join at /waitlist show up here. Share the page: /waitlist?ref=twitter remembers where they came from."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>From</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-0" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="max-w-xs truncate">{e.email}</TableCell>
                  <TableCell className="max-w-32 truncate text-muted-foreground">
                    {e.source ?? "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground tabular-nums">
                    {new Date(e.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Status entry={e} />
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${e.email}`}
                      onClick={() => remove(e)}
                    >
                      <Trash2Icon />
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
