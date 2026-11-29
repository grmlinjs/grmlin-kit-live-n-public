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
import { PASSWORD_MIN } from "~/features/auth/auth-schemas"
import type { FormResult } from "~/lib/forms"
import { FIELDS, forIntent } from "~/shared/forms/shared-forms-grid"

export function PasswordCard({ result }: { result?: FormResult }) {
  const r = forIntent(result, "password")
  useFormSaveFeedback(r, "password")
  return (
    <Card>
      <Form method="post">
        <CardHeader className="mb-4">
          <CardTitle>Password</CardTitle>
          <CardDescription>
            Changing it signs you out everywhere else.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className={FIELDS}>
            <FormAlert result={r} />
            <TextField
              name="currentPassword"
              type="password"
              label="Current password"
              autoComplete="current-password"
              required
              result={r}
            />
            <TextField
              name="password"
              type="password"
              label="New password"
              autoComplete="new-password"
              minLength={PASSWORD_MIN}
              required
              result={r}
            />
            <TextField
              name="confirmPassword"
              type="password"
              label="Confirm new password"
              autoComplete="new-password"
              required
              result={r}
            />
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-2 justify-end">
          <SubmitButton intent="password">Change password</SubmitButton>
        </CardFooter>
      </Form>
    </Card>
  )
}
