import { CircleAlertIcon, CircleCheckIcon } from "lucide-react"
import { Alert, AlertDescription } from "~ui/primitives/alert"
import { type FormResult } from "~/lib/forms"

/** Form-level error or success message from the action. */
export function FormAlert({ result }: { result?: FormResult }) {
  if (result?.success) {
    return (
      <Alert>
        <CircleCheckIcon />
        <AlertDescription>{result.success}</AlertDescription>
      </Alert>
    )
  }
  if (result?.error) {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    )
  }
  return null
}
