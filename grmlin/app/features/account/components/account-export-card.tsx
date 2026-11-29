import { IconDownload } from "@tabler/icons-react"

import { Button } from "~ui/primitives/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~ui/primitives/card"
import { EXPORT_URL } from "~/features/account/account-data-api"
import { useConfirm } from "~ui/shared/shared-confirm-dialog"

/** "Download my data": one JSON file with everything held about this person. */
export function ExportCard({ impersonated }: { impersonated: boolean }) {
  const confirm = useConfirm()
  return (
    <Card>
      <CardHeader className="mb-4">
        <CardTitle>Download your data</CardTitle>
        <CardDescription>
          One file with everything we hold about you: your account, how you sign
          in, where you're signed in, your spaces, what you did, and what each
          feature keeps about you. It's JSON, a format any program can read.
        </CardDescription>
      </CardHeader>
      <CardFooter className="mt-2 justify-end">
        {impersonated ? (
          // Shown, not hidden: clicking says why it can't run (rule 23).
          <Button
            variant="outline"
            onClick={() =>
              confirm({
                title: "Only they can download this",
                description:
                  "You're logged in as someone else. Their data is theirs to download: ask them to do it from their own account.",
                confirmText: "OK",
                cancelText: "Close",
              })
            }
          >
            <IconDownload className="shrink-0" />
            Download my data
          </Button>
        ) : (
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={EXPORT_URL} download />}
          >
            <IconDownload className="shrink-0" />
            Download my data
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
