import { useState } from "react"

import { Button } from "~ui/primitives/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~ui/primitives/card"
import { useConfirm } from "~ui/shared/shared-confirm-dialog"
import { DeleteAccountDialog } from "~/features/account/components/account-delete-dialog"

/** "Delete my account": opens the dialog that says what will happen first. */
export function DeleteAccountCard({
  email,
  impersonated,
}: {
  email: string
  impersonated: boolean
}) {
  const [open, setOpen] = useState(false)
  const confirm = useConfirm()
  return (
    <Card>
      <CardHeader className="mb-4">
        <CardTitle>Delete your account</CardTitle>
        <CardDescription>
          Removes your account and the spaces only you use. Before anything
          happens you'll see exactly what goes, and we email you a link to
          confirm.
        </CardDescription>
      </CardHeader>
      <CardFooter className="mt-2 justify-end">
        <Button
          variant="destructive"
          onClick={() =>
            impersonated
              ? confirm({
                  title: "Only they can delete their account",
                  description:
                    "You're logged in as someone else. The confirmation goes to their inbox, so they have to do it themselves. To remove a user yourself, use Studio → Users.",
                  confirmText: "OK",
                  cancelText: "Close",
                })
              : setOpen(true)
          }
        >
          Delete my account
        </Button>
      </CardFooter>
      <DeleteAccountDialog open={open} onOpenChange={setOpen} email={email} />
    </Card>
  )
}
