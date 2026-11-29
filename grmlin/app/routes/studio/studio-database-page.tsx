import { LoaderCircleIcon } from "lucide-react"
import { useState } from "react"
import { useRevalidator } from "react-router"
import { toast } from "sonner"

import { Badge } from "~ui/primitives/badge"
import { Button } from "~ui/primitives/button"
import { studio, type DatabaseStatus } from "~/features/studio/studio-api"
import { Row } from "~/features/studio/components/studio-row-item"
import { Section } from "~/features/studio/components/studio-section-card"
import { StatusDot } from "~/features/studio/components/studio-status-dot"
import { StudioPage } from "~/features/studio/components/studio-page-layout"

import type { Route } from "./+types/studio-database-page"

export async function clientLoader() {
  return studio<DatabaseStatus>("/database")
}

const commands = [
  {
    cmd: "neon checkout <branch> --create",
    what: "Work on a new Neon branch (writes DATABASE_URL to .env.local)",
  },
  {
    cmd: "bun run grm:db:generate --name=<change>",
    what: "Turn schema changes in neon/schema into a migration",
  },
  {
    cmd: "bun run grm:db:migrate",
    what: "Apply migrations to the checked-out branch",
  },
  { cmd: "bun run grm:db:browse", what: "Browse your data in Drizzle Studio" },
]

export default function StudioDatabase({ loaderData }: Route.ComponentProps) {
  const { neon, migrations } = loaderData
  const revalidator = useRevalidator()
  const [output, setOutput] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const pending =
    migrations.applied === null
      ? null
      : migrations.files.length - migrations.applied

  return (
    <StudioPage
      title="Database"
      description="Lakebase Postgres on Neon, with Drizzle migrations in neon/."
    >
      <Section title="Connection">
        <Row
          label={
            <span className="flex items-center gap-2">
              <StatusDot ok={!migrations.error} />
              Neon branch
            </span>
          }
          hint={migrations.error ?? "Connected"}
        >
          {neon ? (
            <Badge variant="secondary">{neon.branch}</Badge>
          ) : (
            <Badge variant="outline">not linked</Badge>
          )}
        </Row>
        {neon?.projectId && (
          <Row label="Project" hint="From .neon (per developer, git-ignored)">
            <code className="text-xs">{neon.projectId}</code>
          </Row>
        )}
      </Section>

      <Section
        title="Migrations"
        description="Files in neon/migrations vs. what this branch has applied."
      >
        <Row
          label={`${migrations.files.length} migration file${migrations.files.length === 1 ? "" : "s"}`}
          hint={
            pending === null
              ? "Can't read applied migrations."
              : pending > 0
                ? `${pending} pending on this branch`
                : "Everything applied"
          }
        >
          <Button
            size="sm"
            disabled={running || pending === 0}
            onClick={async () => {
              setRunning(true)
              const res = await studio<{ ok: boolean; output: string }>(
                "/database/migrate",
                { method: "POST", json: {} }
              )
              setOutput(res.output)
              setRunning(false)
              res.ok
                ? toast.success("Migrations applied")
                : toast.error("Migration failed")
              revalidator.revalidate()
            }}
          >
            {running && <LoaderCircleIcon className="animate-spin" />}
            Apply migrations
          </Button>
        </Row>
        {migrations.files.map((f, i) => (
          <Row key={f} label={<code className="text-xs">{f}</code>}>
            {migrations.applied !== null && (
              <Badge variant={i < migrations.applied ? "secondary" : "outline"}>
                {i < migrations.applied ? "applied" : "pending"}
              </Badge>
            )}
          </Row>
        ))}
      </Section>

      {output && (
        <pre className="max-h-72 overflow-auto rounded-xl bg-muted p-4 font-mono text-xs whitespace-pre-wrap">
          {output}
        </pre>
      )}

      <Section title="Commands" description="Run these in your terminal.">
        {commands.map((c) => (
          <Row
            key={c.cmd}
            label={<code className="text-xs">{c.cmd}</code>}
            hint={c.what}
          >
            {null}
          </Row>
        ))}
      </Section>
    </StudioPage>
  )
}
