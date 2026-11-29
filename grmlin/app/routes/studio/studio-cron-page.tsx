import { formatDistanceToNowStrict } from "date-fns"
import { LoaderCircleIcon, PlayIcon } from "lucide-react"
import { useState } from "react"

import { Badge } from "~ui/primitives/badge"
import { Button } from "~ui/primitives/button"
import {
  studio,
  type CronRun,
  type CronState,
} from "~/features/studio/studio-api"
import { Row } from "~/features/studio/components/studio-row-item"
import { Section } from "~/features/studio/components/studio-section-card"
import { StatusDot } from "~/features/studio/components/studio-status-dot"
import { StudioPage } from "~/features/studio/components/studio-page-layout"
import { cronError, nextRun } from "~grmcore/cron"

import type { Route } from "./+types/studio-cron-page"

export async function clientLoader() {
  return studio<CronState>("/cron")
}

const howItRuns: Record<string, string> = {
  netlify:
    "Netlify scheduled functions: one per job, generated at build (build/functions/cron-*.mjs).",
  cloudflare:
    "Cloudflare cron triggers: the schedules are added to the Worker config at build.",
  node: "The Node server checks every minute, in-process. Set GRMLIN_CRON=off on extra instances.",
}

function JobRow({
  name,
  schedule,
  hasCode,
}: {
  name: string
  schedule: string
  hasCode: boolean
}) {
  const [running, setRunning] = useState(false)
  const [run, setRun] = useState<CronRun | null>(null)
  const error = cronError(schedule)
  const next = error ? null : nextRun(schedule)

  return (
    <div className="flex flex-col gap-2 px-5 py-4">
      <Row
        label={
          <span className="flex items-center gap-2">
            <StatusDot ok={!error && hasCode} />
            <span className="font-medium">{name}</span>
            <code className="text-xs text-muted-foreground">{schedule}</code>
          </span>
        }
        hint={
          error ??
          (!hasCode
            ? `No "${name}" function in grmcore/server/cron/jobs.server.ts`
            : next &&
              `Next run in ${formatDistanceToNowStrict(next)} (${next.toISOString().slice(0, 16).replace("T", " ")} UTC)`)
        }
      >
        <Button
          size="sm"
          variant="outline"
          disabled={running || !hasCode}
          onClick={async () => {
            setRunning(true)
            try {
              setRun(
                await studio<CronRun>("/cron", {
                  method: "POST",
                  json: { job: name },
                })
              )
            } finally {
              setRunning(false)
            }
          }}
        >
          {running ? (
            <LoaderCircleIcon className="animate-spin" />
          ) : (
            <PlayIcon />
          )}
          Run now
        </Button>
      </Row>
      {run && (
        <pre
          className={
            run.ok
              ? "overflow-x-auto rounded-md bg-muted px-3 py-2 text-xs"
              : "overflow-x-auto rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive"
          }
        >
          {run.ok
            ? `✓ ${run.ms}ms\n${JSON.stringify(run.result, null, 2)}`
            : `✗ ${run.error}`}
        </pre>
      )}
    </div>
  )
}

export default function StudioCron({ loaderData }: Route.ComponentProps) {
  const { scheduled, code, target } = loaderData
  const jobs = Object.entries(scheduled)
  const unscheduled = code.filter((name) => !(name in scheduled))

  return (
    <StudioPage
      title="Cron"
      description={
        <>
          Schedules in <code>grmlin.config.ts → cron</code> (UTC), code in{" "}
          <code>grmcore/server/cron/jobs.server.ts</code>. Run now uses your dev
          database.
        </>
      }
    >
      <Section
        title="Jobs"
        description={
          howItRuns[target] ?? "Call POST /api/cron/<job> from any scheduler."
        }
      >
        {jobs.length === 0 && (
          <Row
            label="No jobs yet"
            hint='Add one: cron: { "weekly-digest": "0 9 * * 1" } and a function with the same name.'
          >
            {null}
          </Row>
        )}
        {jobs.map(([name, schedule]) => (
          <JobRow
            key={name}
            name={name}
            schedule={schedule}
            hasCode={code.includes(name)}
          />
        ))}
        {unscheduled.map((name) => (
          <Row
            key={name}
            label={
              <span className="flex items-center gap-2">
                <StatusDot ok={false} warn />
                <span className="font-medium">{name}</span>
              </span>
            }
            hint="Has code but no schedule in grmlin.config.ts → cron, so it never runs."
          >
            <Badge variant="outline">unscheduled</Badge>
          </Row>
        ))}
      </Section>

      <Section
        title="From anywhere"
        description="Every job is also an endpoint, for GitHub Actions, cron-job.org or a crontab."
      >
        <div className="px-5 py-4">
          <pre className="overflow-x-auto rounded-md bg-muted px-3 py-2 text-xs">
            {`curl -X POST "$APP_URL/api/cron/<job>" \\\n  -H "Authorization: Bearer $CRON_SECRET"`}
          </pre>
          <p className="mt-2 text-xs text-muted-foreground">
            Off until CRON_SECRET is set (Studio → Credentials → App).
          </p>
        </div>
      </Section>
    </StudioPage>
  )
}
