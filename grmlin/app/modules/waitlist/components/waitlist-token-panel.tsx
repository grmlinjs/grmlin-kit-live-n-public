// /waitlist/confirm and /waitlist/leave: one button that acts on the token
// from the email's link. A click, not the link alone, so mail scanners that
// open every link can't confirm (or remove) anyone.
import { CircleAlertIcon, CircleCheckIcon } from "lucide-react"
import { useState } from "react"
import { useSearchParams } from "react-router"

import { Alert, AlertDescription } from "~ui/primitives/alert"
import { Button } from "~ui/primitives/button"
import { Spinner } from "~ui/primitives/spinner"

type Step = "idle" | "working" | "done" | { error: string }

export function WaitlistTokenPanel({
  action,
  run,
  done,
  destructive,
}: {
  action: string
  run: (token: string) => Promise<unknown>
  done: string
  destructive?: boolean
}) {
  const [params] = useSearchParams()
  const token = params.get("token") ?? ""
  const [step, setStep] = useState<Step>("idle")

  if (!token)
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertDescription>
          This link is missing its code. Open the link from the email again.
        </AlertDescription>
      </Alert>
    )
  if (step === "done")
    return (
      <Alert>
        <CircleCheckIcon />
        <AlertDescription>{done}</AlertDescription>
      </Alert>
    )
  return (
    <div className="flex flex-col items-center gap-4">
      <Button
        variant={destructive ? "destructive" : "default"}
        disabled={step === "working"}
        onClick={async () => {
          setStep("working")
          try {
            await run(token)
            setStep("done")
          } catch (e) {
            setStep({ error: (e as Error).message })
          }
        }}
      >
        {step === "working" && <Spinner />}
        {action}
      </Button>
      {typeof step === "object" && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>{step.error}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
