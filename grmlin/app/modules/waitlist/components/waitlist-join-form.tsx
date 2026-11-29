// The join form on /waitlist: one email field. The answer is the same
// whether the email is new or already on the list ("check your inbox").
import { CircleAlertIcon, MailCheckIcon } from "lucide-react"
import { useState, type FormEvent } from "react"

import { Alert, AlertDescription, AlertTitle } from "~ui/primitives/alert"
import { Button } from "~ui/primitives/button"
import { Field, FieldDescription, FieldLabel } from "~ui/primitives/field"
import { Input } from "~ui/primitives/input"
import { Spinner } from "~ui/primitives/spinner"

import { waitlistApi } from "../waitlist-api"

type Status =
  | { step: "idle" }
  | { step: "sending" }
  | { step: "sent"; email: string; emailSent: boolean }
  | { step: "error"; message: string }

export function WaitlistJoinForm({ source }: { source?: string }) {
  const [status, setStatus] = useState<Status>({ step: "idle" })

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get("email") ?? "")
    setStatus({ step: "sending" })
    try {
      const { emailSent } = await waitlistApi.join({
        email,
        source,
        website: String(data.get("website") ?? ""),
      })
      setStatus({ step: "sent", email, emailSent })
    } catch (e) {
      setStatus({ step: "error", message: (e as Error).message })
    }
  }

  if (status.step === "sent" && !status.emailSent)
    return (
      <Alert>
        <CircleAlertIcon />
        <AlertTitle>You're on the list, but the email didn't go</AlertTitle>
        <AlertDescription className="break-words">
          We saved <span className="break-all">{status.email}</span>, but
          couldn't send the confirmation just now. Try again in a few minutes:
          joining twice is fine.
        </AlertDescription>
      </Alert>
    )
  if (status.step === "sent")
    return (
      <Alert>
        <MailCheckIcon />
        <AlertTitle>Check your inbox</AlertTitle>
        <AlertDescription className="break-words">
          We sent a link to <span className="break-all">{status.email}</span>.
          Open it to confirm your place. Nothing there in a few minutes? Look in
          your spam folder.
        </AlertDescription>
      </Alert>
    )

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-4">
      {/* People never see this field; bots fill it in. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />
      <Field>
        <FieldLabel htmlFor="waitlist-email">Your email</FieldLabel>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="waitlist-email"
            name="email"
            type="email"
            required
            placeholder="me@company.com"
            autoComplete="email"
            className="min-w-0 flex-1"
          />
          <Button type="submit" disabled={status.step === "sending"}>
            {status.step === "sending" && <Spinner />}
            Join the waitlist
          </Button>
        </div>
        <FieldDescription>
          One email to confirm, one when we open. Nothing else, and you can
          leave any time.
        </FieldDescription>
      </Field>
      {status.step === "error" && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>{status.message}</AlertDescription>
        </Alert>
      )}
    </form>
  )
}
