// API keys: list, create (the token shows once), revoke. Used by a space's
// Settings (space keys) and Studio → API keys (platform keys).
import { CopyIcon, KeyRoundIcon, Trash2Icon } from "lucide-react"
import { useEffect, useState, type FormEvent } from "react"

import { useConfirm } from "~ui/shared/shared-confirm-dialog"
import { Alert, AlertDescription } from "~ui/primitives/alert"
import { Badge } from "~ui/primitives/badge"
import { Button } from "~ui/primitives/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~ui/primitives/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~ui/primitives/select"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { TextField } from "~/shared/forms/shared-forms-text-field"
import { api } from "~/lib/api"
import type { FormResult } from "~/lib/forms"

export type ApiKey = {
  id: string
  name: string
  prefix: string
  role: string
  createdAt: string
  lastUsedAt: string | null
  expiresAt: string | null
}

const EXPIRY = [
  { value: "never", label: "Never expires" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "365", label: "1 year" },
]

const day = (d: string | null) => (d ? new Date(d).toLocaleDateString() : "—")

export function ApiKeysCard({
  url,
  description,
  roles,
  example,
}: {
  /** The list/create endpoint, e.g. /api/spaces/grmlin/api-keys. */
  url: string
  description: React.ReactNode
  /** Roles a key can act as (space keys); omit for platform keys. */
  roles?: { value: string; label: string }[]
  /** An endpoint to show in the curl example. */
  example: string
}) {
  const confirm = useConfirm()
  const [keys, setKeys] = useState<ApiKey[] | null>(null)
  const [result, setResult] = useState<FormResult>()
  const [created, setCreated] = useState<string | null>(null)
  const [role, setRole] = useState(roles?.at(-1)?.value)
  const [expiry, setExpiry] = useState("never")
  const [busy, setBusy] = useState(false)

  const load = () =>
    api<ApiKey[]>(url)
      .then(setKeys)
      .catch((e: Error) => setResult({ error: e.message }))
  useEffect(() => {
    void load()
  }, [url])

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const name = String(new FormData(form).get("name") ?? "")
    setBusy(true)
    setResult(undefined)
    try {
      const { token } = await api<{ token: string }>(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          role,
          expiresInDays: expiry === "never" ? null : Number(expiry),
        }),
      })
      setCreated(token)
      form.reset()
      await load()
    } catch (error) {
      setResult({ error: (error as Error).message })
    } finally {
      setBusy(false)
    }
  }

  async function revoke(key: ApiKey) {
    if (
      !(await confirm({
        title: `Revoke "${key.name}"?`,
        description:
          "Anything using it stops working straight away. This can't be undone.",
        destructive: true,
        confirmText: "Revoke",
      }))
    )
      return
    await api(`${url}/${key.id}`, { method: "DELETE" }).catch((e: Error) =>
      setResult({ error: e.message })
    )
    await load()
  }

  return (
    <Card>
      <CardHeader className="mb-4">
        <CardTitle>API keys</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <FormAlert result={result} />
        {created && (
          <Alert>
            <KeyRoundIcon />
            <AlertDescription className="flex flex-col gap-2">
              <span>Copy it now: it won't be shown again.</span>
              <code
                className="font-mono text-xs break-all text-foreground"
                data-testid="new-api-key"
              >
                {created}
              </code>
              <pre className="overflow-x-auto rounded-md bg-muted p-2 text-xs text-foreground">
                {`curl ${typeof window === "undefined" ? "" : window.location.origin}${example} \\\n  -H "Authorization: Bearer ${created}"`}
              </pre>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void navigator.clipboard.writeText(created)}
                >
                  <CopyIcon /> Copy key
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setCreated(null)}
                >
                  Done
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={create} className="flex flex-wrap items-end gap-2">
          <div className="min-w-48 flex-1">
            <TextField
              id="api-key-name"
              name="name"
              label="Name"
              placeholder="e.g. Reporting worker"
              required
            />
          </div>
          {roles && (
            <Select value={role} onValueChange={(v) => v && setRole(v)}>
              <SelectTrigger className="w-32" aria-label="Acts as">
                {/* Base UI shows the raw value unless given the label (packages/ui/README.md → Selects). */}
                <SelectValue>
                  {roles.find((r) => r.value === role)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {roles.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Select value={expiry} onValueChange={(v) => v && setExpiry(v)}>
            <SelectTrigger className="w-36" aria-label="Expires">
              <SelectValue>
                {EXPIRY.find((e) => e.value === expiry)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {EXPIRY.map((e) => (
                <SelectItem key={e.value} value={e.value}>
                  {e.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="submit" disabled={busy}>
            <KeyRoundIcon /> Create key
          </Button>
        </form>

        <div className="divide-y rounded-lg shadow-2xs">
          {keys?.length === 0 && (
            <p className="p-4 text-sm text-muted-foreground">No keys yet.</p>
          )}
          {keys?.map((k) => (
            <div key={k.id} className="flex flex-wrap items-center gap-3 p-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-sm font-medium">
                  {k.name}
                  {roles && (
                    <Badge variant="outline">
                      {roles.find((r) => r.value === k.role)?.label ?? k.role}
                    </Badge>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  <code>{k.prefix}…</code> · created {day(k.createdAt)} · last
                  used {day(k.lastUsedAt)}
                  {k.expiresAt && <> · expires {day(k.expiresAt)}</>}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Revoke ${k.name}`}
                onClick={() => void revoke(k)}
              >
                <Trash2Icon />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
