import type { FormResult } from "~/lib/forms"

/** Fields two to a row on wider screens; alerts and notes span the row. */
export const FIELDS =
  "grid gap-4 md:grid-cols-2 [&>[data-slot=alert]]:col-span-full"

/** Only show a result on the form that produced it (a page with several forms). */
export const forIntent = (result: FormResult | undefined, intent: string) =>
  result?.intent === intent ? result : undefined
