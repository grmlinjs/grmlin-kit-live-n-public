import { Form } from "react-router"
import { useFormSaveFeedback } from "~/shared/forms/use-form-save-feedback"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~ui/primitives/card"
import { FieldGroup } from "~ui/primitives/field"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { SubmitButton } from "~/shared/forms/shared-forms-submit-button"
import { TextField } from "~/shared/forms/shared-forms-text-field"
import type { SessionUser } from "~/features/space/space-types"
import type { FormResult } from "~/lib/forms"
import { FIELDS, forIntent } from "~/shared/forms/shared-forms-grid"

export function ProfileCard({
  user,
  result,
}: {
  user: SessionUser
  result?: FormResult
}) {
  const r = forIntent(result, "profile")
  useFormSaveFeedback(r, "profile")
  return (
    <Card>
      <Form method="post">
        <CardHeader className="mb-4">
          <CardTitle>Profile</CardTitle>
          <CardDescription>How you appear across the app.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className={FIELDS}>
            <FormAlert result={r} />
            <TextField
              name="name"
              label="Name"
              defaultValue={user.name}
              autoComplete="name"
              required
              result={r}
            />
            <TextField
              name="email"
              label="Email"
              defaultValue={user.email}
              disabled
              description="Contact support to change your email."
            />
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-2 justify-end">
          <SubmitButton intent="profile">Save</SubmitButton>
        </CardFooter>
      </Form>
    </Card>
  )
}
