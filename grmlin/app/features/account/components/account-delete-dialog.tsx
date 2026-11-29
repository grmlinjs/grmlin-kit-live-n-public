// "Delete my account": what it will do, what stops it, then an emailed link.
import { IconAlertTriangle, IconMailCheck } from "@tabler/icons-react"
import { useEffect, useState } from "react"
import { Link } from "react-router"

import { Alert, AlertDescription, AlertTitle } from "~ui/primitives/alert"
import { Button } from "~ui/primitives/button"
import {
  SharedDialogBody,
  SharedDialogHeading,
} from "~ui/shared/shared-dialog-layout"
import { SharedFullscreenDialog } from "~ui/shared/shared-fullscreen-dialog"
import { SharedLoading } from "~ui/shared/shared-loading"
import { useSaveFeedback } from "~ui/shared/shared-save-feedback"
import {
  deletionPlan,
  requestDeletion,
  type DeletionPlan,
} from "~/features/account/account-data-api"
import { spacePath } from "~grmcore/modules/areas"

type State =
  | { step: "loading" }
  | { step: "failed"; error: string }
  | { step: "plan"; plan: DeletionPlan }
  | { step: "sent" }

const names = (spaces: { name: string }[]) =>
  spaces.map((s) => s.name).join(", ")

export function DeleteAccountDialog({
  open,
  onOpenChange,
  email,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  email: string
}) {
  const [state, setState] = useState<State>({ step: "loading" })
  const save = useSaveFeedback()

  const load = () => {
    setState({ step: "loading" })
    deletionPlan()
      .then((plan) => setState({ step: "plan", plan }))
      .catch((e: Error) => setState({ step: "failed", error: e.message }))
  }
  // Fresh every time it opens: you may have just fixed a blocker.
  useEffect(() => {
    if (open) load()
  }, [open])

  const send = async () => {
    const ok = await save(() => requestDeletion(), { saved: "Email sent" })
    if (ok) setState({ step: "sent" })
  }

  return (
    <SharedFullscreenDialog
      open={open}
      onOpenChange={onOpenChange}
      trigger={<span />}
      triggerClassName="hidden"
      historyKey="deleteAccount"
    >
      <SharedDialogBody>
        <SharedDialogHeading
          title="Delete your account"
          description="Your account goes for good: your profile, how you sign in, and your place in every space. This can't be undone."
        />
        {state.step === "loading" && <SharedLoading />}
        {state.step === "failed" && (
          <SharedLoading label={state.error} onRetry={load} />
        )}
        {state.step === "sent" && (
          <Alert>
            <IconMailCheck />
            <AlertTitle>Check your inbox</AlertTitle>
            <AlertDescription className="break-words">
              We sent a link to <span className="break-all">{email}</span>. Open
              it in this browser, while you're signed in, and your account is
              deleted. The link works for one day; until then nothing changes.
            </AlertDescription>
          </Alert>
        )}
        {state.step === "plan" && (
          <PlanView
            plan={state.plan}
            onSend={send}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </SharedDialogBody>
    </SharedFullscreenDialog>
  )
}

function PlanView({
  plan,
  onSend,
  onCancel,
}: {
  plan: DeletionPlan
  onSend: () => void
  onCancel: () => void
}) {
  const { spacesDeleted, spacesLeft, blockers } = plan
  return (
    <>
      <ul className="flex list-disc flex-col gap-2 ps-5 text-base">
        {spacesDeleted.length > 0 && (
          <li className="break-words">
            <strong>Deleted with you</strong>, because only you are in them:{" "}
            {names(spacesDeleted)}. Everything in them goes too, files included.
          </li>
        )}
        {spacesLeft.length > 0 && (
          <li className="break-words">
            <strong>You leave</strong> {names(spacesLeft)}. They carry on for
            the people still in them; things you wrote there stay, under
            "Deleted account" instead of your name.
          </li>
        )}
        <li>
          A record that an account was deleted stays in our security log,
          without your name or email.
        </li>
      </ul>

      {blockers.length > 0 ? (
        <Alert variant="destructive">
          <IconAlertTriangle />
          <AlertTitle>First, sort these out</AlertTitle>
          <AlertDescription>
            <ul className="flex flex-col gap-3">
              {blockers.map((b) => (
                <li key={b.space.id + b.problem} className="break-words">
                  {b.problem} {b.fix}{" "}
                  <Link
                    className="underline underline-offset-4"
                    to={spacePath(b.space.slug, b.page)}
                  >
                    Open {b.space.name}
                  </Link>
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : (
        <p className="text-base text-muted-foreground">
          To make sure it's you, we email you a link. Nothing is deleted until
          you open it.
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          Keep my account
        </Button>
        {blockers.length === 0 && (
          <Button variant="destructive" onClick={onSend}>
            Email me the link
          </Button>
        )}
      </div>
    </>
  )
}
