import type { ComponentProps, ReactNode } from "react"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "~ui/primitives/field"
import { Input } from "~ui/primitives/input"
import { errorsFor, type FormResult } from "~/lib/forms"

export function TextField({
  name,
  label,
  result,
  description,
  labelAside,
  ...input
}: ComponentProps<typeof Input> & {
  name: string
  label: ReactNode
  result?: FormResult
  description?: ReactNode
  /** Rendered at the end of the label row, e.g. "Forgot password?". */
  labelAside?: ReactNode
}) {
  const errors = errorsFor(result, name)
  const id = input.id ?? name
  return (
    <Field data-invalid={errors?.length ? true : undefined}>
      <div className="flex items-center">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {labelAside && <div className="ml-auto">{labelAside}</div>}
      </div>
      <Input
        id={id}
        name={name}
        aria-invalid={errors?.length ? true : undefined}
        className="bg-background"
        {...input}
      />
      {description && !errors?.length && (
        <FieldDescription>{description}</FieldDescription>
      )}
      <FieldError errors={errors} />
    </Field>
  )
}
