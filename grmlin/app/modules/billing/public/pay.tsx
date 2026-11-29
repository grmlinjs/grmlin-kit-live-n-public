// /billing/pay: where Paddle's checkout opens (Paddle → Checkout → Checkout
// settings → default payment link = <APP_URL>/billing/pay). The server made
// the transaction and sent the browser here with ?_ptxn=<id>; Paddle.js sees
// it and opens the overlay. Afterwards: back to the billing page (?next), or
// to where they came from if they close it (?back). Only paths on this site.
import { CircleAlertIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { useSearchParams } from "react-router"

import { publicConfig } from "~/config/public"
import { safeRedirect } from "~/lib/redirect"
import { Alert, AlertDescription } from "~ui/primitives/alert"
import { Button } from "~ui/primitives/button"
import { SharedLoading } from "~ui/shared/shared-loading"

export const meta = () => [
  { title: "Checkout" },
  { name: "robots", content: "noindex" },
]

const PADDLE_JS = "https://cdn.paddle.com/paddle/v2/paddle.js"

type PaddleEvent = { name?: string }
type PaddleGlobal = {
  Environment: { set: (env: "sandbox") => void }
  Initialize: (options: {
    token: string
    eventCallback?: (event: PaddleEvent) => void
  }) => void
}

/** Load Paddle.js once. */
function loadPaddle(): Promise<PaddleGlobal> {
  const w = window as unknown as { Paddle?: PaddleGlobal }
  if (w.Paddle) return Promise.resolve(w.Paddle)
  return new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src = PADDLE_JS
    script.async = true
    script.onload = () =>
      w.Paddle ? resolve(w.Paddle) : reject(new Error("Paddle.js didn't load"))
    script.onerror = () =>
      reject(
        new Error("Couldn't load Paddle's checkout. Check your connection.")
      )
    document.head.appendChild(script)
  })
}

export default function PayPage() {
  const [params] = useSearchParams()
  const next = safeRedirect(params.get("next"), "/space")
  const back = safeRedirect(params.get("back"), "/space")
  const paddle = publicConfig.billing.paddle
  const [error, setError] = useState<string | null>(
    !paddle
      ? "Paddle isn't set up here: add PUBLIC_PADDLE_CLIENT_TOKEN (Studio → Credentials)."
      : !params.get("_ptxn")
        ? "This page opens a Paddle checkout, but there's nothing to pay for. Start again from your billing page."
        : null
  )

  useEffect(() => {
    if (!paddle || !params.get("_ptxn")) return
    let done = false
    loadPaddle()
      .then((Paddle) => {
        if (paddle.environment === "sandbox") Paddle.Environment.set("sandbox")
        Paddle.Initialize({
          token: paddle.clientToken,
          eventCallback: (event) => {
            if (event.name === "checkout.completed") {
              done = true
              window.location.assign(next)
            }
            // Closed without paying: back where they came from.
            if (event.name === "checkout.closed" && !done)
              window.location.assign(back)
          },
        })
      })
      .catch((e: Error) => setError(e.message))
  }, [paddle, params, next, back])

  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      {error ? (
        <div className="flex max-w-md flex-col items-center gap-4">
          <Alert variant="destructive">
            <CircleAlertIcon />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={back} />}
          >
            Back
          </Button>
        </div>
      ) : (
        <SharedLoading label="Opening the secure checkout…" />
      )}
    </main>
  )
}
