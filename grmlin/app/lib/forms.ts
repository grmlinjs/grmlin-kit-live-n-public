// ============================================================
// Form helpers shared by every feature's actions and forms
// ============================================================
// Actions return a FormResult; forms render it. Field errors come from Zod,
// form-level errors from the server (e.g. a Better Auth APIError).
// ============================================================

import type { z } from "zod"

export type FieldErrors = Record<string, string[] | undefined>

export type FormResult = {
  /** Form-level error, shown in an alert above the fields. */
  error?: string
  /** Machine code for the error (e.g. Better Auth's EMAIL_NOT_VERIFIED). */
  code?: string
  /** Per-field validation messages, keyed by input name. */
  fieldErrors?: FieldErrors
  /** Success notice, shown in place of the error. */
  success?: string
  /** Saved, but something needs attention (amber in the save flash). */
  warning?: string
  /** Which form on the page produced this result (pages with several forms). */
  intent?: string
}

/** Validate FormData with a Zod object schema. */
export function parseForm<S extends z.ZodType>(
  schema: S,
  formData: FormData
):
  | { data: z.infer<S>; fieldErrors?: undefined }
  | { data?: undefined; fieldErrors: FieldErrors } {
  const result = schema.safeParse(Object.fromEntries(formData))
  if (result.success) return { data: result.data }
  const fieldErrors: FieldErrors = {}
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "form")
    ;(fieldErrors[key] ??= []).push(issue.message)
  }
  return { fieldErrors }
}

/** FieldError-compatible list for one input. */
export function errorsFor(result: FormResult | undefined, name: string) {
  return result?.fieldErrors?.[name]?.map((message) => ({ message }))
}
