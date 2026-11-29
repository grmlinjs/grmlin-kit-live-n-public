import { LoaderCircleIcon } from "lucide-react"
import type { ComponentProps } from "react"
import { useNavigation } from "react-router"
import { Button } from "~ui/primitives/button"

/** Submit button that shows a spinner while *this* intent is submitting. */
export function SubmitButton({
  children,
  intent,
  ...props
}: ComponentProps<typeof Button> & { intent?: string }) {
  const navigation = useNavigation()
  // Any submission in flight disables every submit button (Accept and
  // Decline can't race); the spinner shows on the one that was pressed.
  const busy = navigation.state === "submitting"
  const pending =
    busy &&
    (intent === undefined || navigation.formData?.get("intent") === intent)
  return (
    <Button
      type="submit"
      name={intent ? "intent" : undefined}
      value={intent}
      {...props}
      disabled={busy || props.disabled}
    >
      {pending && <LoaderCircleIcon className="animate-spin" />}
      {children}
    </Button>
  )
}
