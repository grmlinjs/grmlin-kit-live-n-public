// ============================================================
// <DevLogin />: one-click sign-in as a test persona (development only)
// ============================================================
// Renders nothing in production builds. Personas are seeded on first click
// (grmcore/server/dev/seed.server.ts): admin → /studio, user → /space, guest → /portal/grmlin.
// ============================================================

import {
  LoaderCircleIcon,
  ShieldCheckIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react"
import { useState } from "react"

import { Button } from "~ui/primitives/button"
import { twoFactorPath } from "~/features/auth/auth-actions"
import { authClient } from "~/features/auth/auth-client"

type Persona = "admin" | "user" | "guest"

const labels: Record<Persona, { label: string; icon: typeof UserIcon }> = {
  admin: { label: "SaaS admin", icon: ShieldCheckIcon },
  user: { label: "User (space owner)", icon: UserIcon },
  guest: { label: "User's guest", icon: UsersIcon },
}

export function DevLogin({
  personas = ["admin", "user", "guest"],
  redirectTo,
}: {
  personas?: Persona[]
  /** Override where to go after sign-in (default: the persona's home). */
  redirectTo?: string
}) {
  const [busy, setBusy] = useState<Persona | null>(null)
  const [error, setError] = useState<string | null>(null)
  if (!import.meta.env.DEV) return null

  async function login(persona: Persona) {
    setBusy(persona)
    setError(null)
    try {
      const res = await fetch("/__grmlin/api/dev-login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Grmlin-Studio": "1" },
        body: JSON.stringify({ persona }),
      })
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string }
        throw new Error(body.error ?? `Dev login failed (${res.status})`)
      }
      const { email, password, home } = (await res.json()) as {
        email: string
        password: string
        home: string
      }
      await authClient()
        .signOut()
        .catch(() => {})
      const { data, error } = await authClient().signIn.email({
        email,
        password,
      })
      if (error) throw new Error(error.message)
      const to = redirectTo ?? home
      // A persona you turned two-factor on for still asks for the code.
      window.location.assign(
        data && "twoFactorRedirect" in data && data.twoFactorRedirect
          ? twoFactorPath(to)
          : to
      )
    } catch (e) {
      setError((e as Error).message)
      setBusy(null)
    }
  }

  return (
    <div className="mt-6 rounded-xl border border-dashed border-warning/50 bg-warning/5 p-3">
      <p className="mb-2 text-center text-xs font-medium text-warning-text">
        Dev login · not in production
      </p>
      <div className="flex flex-col gap-1.5">
        {personas.map((p) => {
          const { label, icon: Icon } = labels[p]
          return (
            <Button
              key={p}
              type="button"
              variant="outline"
              size="sm"
              disabled={busy !== null}
              onClick={() => login(p)}
              className="justify-start"
            >
              {busy === p ? (
                <LoaderCircleIcon className="animate-spin" />
              ) : (
                <Icon />
              )}
              {label}
            </Button>
          )
        })}
      </div>
      {error && (
        <p className="mt-2 text-center text-xs text-destructive">{error}</p>
      )}
    </div>
  )
}
