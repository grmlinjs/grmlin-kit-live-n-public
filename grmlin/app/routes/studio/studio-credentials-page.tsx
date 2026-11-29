import { ExternalLinkIcon, LoaderCircleIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { Badge } from "~ui/primitives/badge"
import { Button } from "~ui/primitives/button"
import { Input } from "~ui/primitives/input"
import {
  studio,
  type StudioState,
  type TestResult,
} from "~/features/studio/studio-api"
import { Section } from "~/features/studio/components/studio-section-card"
import { StatusDot } from "~/features/studio/components/studio-status-dot"
import { StudioPage } from "~/features/studio/components/studio-page-layout"
import {
  credentials,
  type Credential,
  type CredentialGroup,
} from "~grmcore/studio/registry"
import type { EnvStatus } from "~grmcore/studio/registry"

import type { Route } from "./+types/studio-credentials-page"

export async function clientLoader() {
  return studio<StudioState>("/state")
}

function CredentialRow({
  c,
  status,
  onChange,
}: {
  c: Credential
  status: EnvStatus[string]
  onChange: (env: EnvStatus) => void
}) {
  const [value, setValue] = useState(c.secret ? "" : (status?.value ?? ""))
  const [busy, setBusy] = useState<string | null>(null)
  const [test, setTest] = useState<TestResult | null>(null)
  const dirty = c.secret ? value !== "" : value !== (status?.value ?? "")

  async function save(next: string | null) {
    setBusy("save")
    try {
      const res = await studio<{ env: EnvStatus }>("/env", {
        method: "POST",
        json: { key: c.key, value: next },
      })
      onChange(res.env)
      if (c.secret) setValue("")
      toast.success(
        next === null ? `${c.key} removed` : `${c.key} saved to .env.local`,
        { description: "Applied right away; no restart needed." }
      )
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="flex flex-col gap-2 px-5 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <StatusDot ok={Boolean(status?.set)} warn={!c.required} />
        <span className="text-sm font-medium">{c.label}</span>
        <code className="text-xs text-muted-foreground">{c.key}</code>
        {c.required && <Badge variant="outline">required</Badge>}
        {c.url && (
          <a
            href={c.url}
            target="_blank"
            rel="noreferrer"
            className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            Get it <ExternalLinkIcon className="size-3" />
          </a>
        )}
      </div>
      <p className="text-xs text-muted-foreground">{c.help}</p>
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (dirty) void save(value.trim())
        }}
      >
        <Input
          type={c.secret ? "password" : "text"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={
            c.secret && status?.set
              ? `${status.masked} (set, type to replace)`
              : (c.placeholder ?? "")
          }
          autoComplete="off"
          spellCheck={false}
          className="min-w-64 flex-1 font-mono text-xs"
        />
        <Button type="submit" size="sm" disabled={!dirty || busy !== null}>
          {busy === "save" && <LoaderCircleIcon className="animate-spin" />}
          Save
        </Button>
        {status?.set && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busy !== null}
            onClick={() => save(null)}
          >
            Clear
          </Button>
        )}
        {c.generate && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy !== null}
            onClick={async () => {
              const res = await studio<{ env: EnvStatus }>(
                "/env/generate-secret",
                { method: "POST", json: { key: c.key } }
              )
              onChange(res.env)
              toast.success("New secret generated", {
                description:
                  c.key === "BETTER_AUTH_SECRET"
                    ? "Existing sessions are signed out."
                    : `${c.key} saved to .env.local.`,
              })
            }}
          >
            Generate
          </Button>
        )}
        {c.test && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy !== null || !status?.set}
            onClick={async () => {
              setBusy("test")
              try {
                setTest(
                  await studio<TestResult>(`/test/${c.test}`, {
                    method: "POST",
                    json: {},
                  })
                )
              } finally {
                setBusy(null)
              }
            }}
          >
            {busy === "test" && <LoaderCircleIcon className="animate-spin" />}
            Test
          </Button>
        )}
      </form>
      {test && (
        <p
          className={
            test.ok ? "text-xs text-success" : "text-xs text-destructive"
          }
        >
          {test.ok ? "✓ " : "✗ "}
          {test.message}
        </p>
      )}
    </div>
  )
}

export default function StudioCredentials({
  loaderData,
}: Route.ComponentProps) {
  const [env, setEnv] = useState(loaderData.env)
  const all = [...credentials, ...loaderData.extraCredentials]
  const groups = [...new Set(all.map((c) => c.group))] as CredentialGroup[]
  return (
    <StudioPage
      title="Credentials"
      description={
        <>
          Keys and ids, saved to <code>{loaderData.envFile}</code>{" "}
          (git-ignored). In production, set the same variables in your host's
          environment.
        </>
      }
    >
      {groups.map((g) => (
        <Section key={g} title={g}>
          {all
            .filter((c) => c.group === g)
            .map((c) => (
              <CredentialRow
                key={c.key}
                c={c}
                status={env[c.key]}
                onChange={setEnv}
              />
            ))}
        </Section>
      ))}
    </StudioPage>
  )
}
