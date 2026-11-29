// Account → Security: turn two-factor sign-in on or off.
// On: password → scan the QR code in an authenticator app → type a code to
// prove it works → save the backup codes. Better Auth stores the secret
// encrypted (table two_factor) and asks for a code at every new sign-in.
import { CopyIcon, ShieldCheckIcon } from "lucide-react"
import QRCode from "qrcode"
import { useEffect, useState, type FormEvent } from "react"
import { useRevalidator } from "react-router"

import { Alert, AlertDescription } from "~ui/primitives/alert"
import { Badge } from "~ui/primitives/badge"
import { Button } from "~ui/primitives/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~ui/primitives/card"
import { FieldGroup } from "~ui/primitives/field"
import { publicConfig } from "~/config/public"
import { authClient } from "~/features/auth/auth-client"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { TextField } from "~/shared/forms/shared-forms-text-field"
import type { FormResult } from "~/lib/forms"

type Step =
  | { name: "idle" }
  | { name: "password"; then: "enable" | "disable" | "codes" }
  | { name: "scan"; uri: string; codes: string[] }
  | { name: "codes"; codes: string[] }

export function TwoFactorCard({
  enabled,
  required,
}: {
  enabled: boolean
  /** Shown when Studio sent you here. */
  required?: boolean
}) {
  const revalidator = useRevalidator()
  const [step, setStep] = useState<Step>({ name: "idle" })
  const [result, setResult] = useState<FormResult>()
  const [busy, setBusy] = useState(false)
  const tf = authClient().twoFactor

  async function run(fn: () => Promise<FormResult | void>) {
    setBusy(true)
    setResult(undefined)
    try {
      const r = await fn()
      if (r) setResult(r)
    } finally {
      setBusy(false)
    }
  }

  const onPassword = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (step.name !== "password") return
    const password = String(new FormData(e.currentTarget).get("password"))
    void run(async () => {
      if (step.then === "enable") {
        const { data, error } = await tf.enable({
          password,
          issuer: publicConfig.name,
        })
        if (error || !data || !("totpURI" in data))
          return { error: error?.message ?? "Wrong password." }
        setStep({ name: "scan", uri: data.totpURI, codes: data.backupCodes })
      } else if (step.then === "disable") {
        const { error } = await tf.disable({ password })
        if (error) return { error: error.message ?? "Wrong password." }
        setStep({ name: "idle" })
        revalidator.revalidate()
        return { success: "Two-factor sign-in is off." }
      } else {
        const { data, error } = await tf.generateBackupCodes({ password })
        if (error || !data)
          return { error: error?.message ?? "Wrong password." }
        setStep({ name: "codes", codes: data.backupCodes })
      }
    })
  }

  const onVerify = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (step.name !== "scan") return
    const code = String(new FormData(e.currentTarget).get("code")).replace(
      /\s+/g,
      ""
    )
    void run(async () => {
      const { error } = await tf.verifyTotp({ code })
      if (error) return { error: "That code didn't work. Try the next one." }
      setStep({ name: "codes", codes: step.codes })
    })
  }

  return (
    <Card>
      <CardHeader className="mb-4">
        <CardTitle className="flex items-center gap-2">
          Two-factor sign-in
          {enabled && (
            <Badge variant="secondary">
              <ShieldCheckIcon /> On
            </Badge>
          )}
        </CardTitle>
        <CardDescription>
          A code from an authenticator app (1Password, Google Authenticator, …)
          at every new sign-in, so a leaked password isn't enough.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          {required && !enabled && (
            <Alert>
              <ShieldCheckIcon />
              <AlertDescription>
                Studio needs two-factor sign-in. Turn it on to continue.
              </AlertDescription>
            </Alert>
          )}
          <FormAlert result={result} />

          {step.name === "password" && (
            <form onSubmit={onPassword} className="flex flex-col gap-4">
              <TextField
                id="two-factor-password"
                name="password"
                type="password"
                label="Your password"
                autoComplete="current-password"
                autoFocus
                required
              />
              <div className="flex gap-2">
                <Button type="submit" disabled={busy}>
                  Continue
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setStep({ name: "idle" })}
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}

          {step.name === "scan" && (
            <form onSubmit={onVerify} className="flex flex-col gap-4">
              <p className="text-sm">
                Scan this with your authenticator app, then enter the code it
                shows.
              </p>
              <TotpQr uri={step.uri} />
              <TextField
                id="two-factor-code"
                name="code"
                label="Code"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                required
              />
              <div>
                <Button type="submit" disabled={busy}>
                  Turn on
                </Button>
              </div>
            </form>
          )}

          {step.name === "codes" && (
            <BackupCodes
              codes={step.codes}
              onDone={() => {
                setStep({ name: "idle" })
                setResult({ success: "Two-factor sign-in is on." })
                revalidator.revalidate()
              }}
            />
          )}
        </FieldGroup>
      </CardContent>
      {step.name === "idle" && (
        <CardFooter className="mt-6 justify-end gap-2">
          {enabled ? (
            <>
              <Button
                variant="outline"
                onClick={() => setStep({ name: "password", then: "codes" })}
              >
                New backup codes
              </Button>
              <Button
                variant="outline"
                onClick={() => setStep({ name: "password", then: "disable" })}
              >
                Turn off
              </Button>
            </>
          ) : (
            <Button
              onClick={() => setStep({ name: "password", then: "enable" })}
            >
              Turn on
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  )
}

function TotpQr({ uri }: { uri: string }) {
  const [src, setSrc] = useState<string>()
  useEffect(() => {
    void QRCode.toDataURL(uri, { margin: 1, width: 192 }).then(setSrc)
  }, [uri])
  const secret = new URL(uri).searchParams.get("secret") ?? ""
  return (
    <div className="flex flex-wrap items-center gap-4">
      {src && (
        <img
          src={src}
          alt="QR code for your authenticator app"
          className="size-48 rounded-lg border bg-white p-1"
        />
      )}
      <div className="flex min-w-0 flex-col gap-1 text-xs text-muted-foreground">
        Can't scan? Enter this key:
        <code
          className="font-mono text-sm break-all text-foreground"
          data-testid="totp-secret"
        >
          {secret}
        </code>
      </div>
    </div>
  )
}

function BackupCodes({
  codes,
  onDone,
}: {
  codes: string[]
  onDone: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm">
        Save these backup codes somewhere safe. Each one signs you in once if
        you lose your phone. They won't be shown again.
      </p>
      <ul
        className="grid grid-cols-2 gap-2 rounded-lg border bg-muted/40 p-4 font-mono text-sm"
        aria-label="Backup codes"
      >
        {codes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => void navigator.clipboard.writeText(codes.join("\n"))}
        >
          <CopyIcon /> Copy
        </Button>
        <Button onClick={onDone}>I've saved them</Button>
      </div>
    </div>
  )
}
