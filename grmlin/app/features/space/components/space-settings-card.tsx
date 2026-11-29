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
import type { FormResult } from "~/lib/forms"
import { FIELDS, forIntent } from "~/shared/forms/shared-forms-grid"

/** A space's name and address (owners and admins). */
export function SpaceCard({
  space,
  result,
}: {
  space: { name: string; slug: string }
  result?: FormResult
}) {
  const r = forIntent(result, "space")
  useFormSaveFeedback(r, "space")
  return (
    <Card>
      <Form method="post">
        <CardHeader className="mb-4">
          <CardTitle>Space</CardTitle>
          <CardDescription>
            Its name and address. Old addresses keep working after a change.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className={FIELDS}>
            <FormAlert result={r} />
            <TextField
              name="name"
              label="Name"
              defaultValue={space.name}
              required
              result={r}
            />
            <TextField
              name="slug"
              label="Address"
              defaultValue={space.slug}
              required
              result={r}
              description="/space/<address>: lowercase letters, numbers and dashes."
            />
          </FieldGroup>
        </CardContent>
        <CardFooter className="mt-2 justify-end">
          <SubmitButton intent="space">Save</SubmitButton>
        </CardFooter>
      </Form>
    </Card>
  )
}
