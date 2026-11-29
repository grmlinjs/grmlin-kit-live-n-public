// The full-page save flash for a React Router <Form> (see ~ui/shared/shared-save-feedback).
//
//   const r = forIntent(result, "profile")
//   useFormSaveFeedback(r, "profile")
//
// While the form submits: the saving flash. When its result comes back:
//   error         → red cross, with the error ("not saved")
//   fieldErrors   → red cross, "check the highlighted fields" (they show inline)
//   warning       → amber, with the warning
//   anything else → green tick (the success message, if there is one)
// `intent` limits it to one form on pages with several (the hidden "intent" input).

import { useEffect, useRef } from "react"
import { useNavigation } from "react-router"

import type { FormResult } from "~/lib/forms"
import { useSaveFlash } from "~ui/shared/shared-save-feedback"

export function useFormSaveFeedback(
  result: FormResult | undefined,
  intent?: string
) {
  const navigation = useNavigation()
  const flash = useSaveFlash()
  const submitting =
    navigation.state === "submitting" &&
    (!intent || navigation.formData?.get("intent") === intent)
  const pending = useRef(false)

  useEffect(() => {
    if (submitting) {
      pending.current = true
      flash.saving()
    }
  }, [submitting, flash])

  useEffect(() => {
    if (!pending.current || navigation.state !== "idle") return
    pending.current = false
    if (!result) return flash.close()
    if (result.error) return flash.failed(result.error)
    if (result.fieldErrors)
      return flash.failed("Check the highlighted fields, then save again.")
    if (result.warning) return flash.warning(result.warning)
    flash.saved(result.success)
  }, [navigation.state, result, flash])
}
