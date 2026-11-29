import { Form } from "react-router"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~ui/primitives/card"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { SubmitButton } from "~/shared/forms/shared-forms-submit-button"
import type { FormResult } from "~/lib/forms"
import { forIntent } from "~/shared/forms/shared-forms-grid"

export function SessionsCard({ result }: { result?: FormResult }) {
  const r = forIntent(result, "sessions")
  return (
    <Card>
      <Form method="post">
        <CardHeader className="mb-4">
          <CardTitle>Sessions</CardTitle>
          <CardDescription>
            Signed in on a device you no longer use? End every session except
            this one.
          </CardDescription>
        </CardHeader>
        {r && (
          <CardContent>
            <FormAlert result={r} />
          </CardContent>
        )}
        <CardFooter className="mt-2 justify-end">
          <SubmitButton intent="sessions" variant="outline">
            Sign out other devices
          </SubmitButton>
        </CardFooter>
      </Form>
    </Card>
  )
}
