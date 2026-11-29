# Base UI Select — Display Values

Source: `src/components/ui/select.tsx` (wraps `@base-ui/react/select`)

---

## The Problem

Base UI's `SelectValue` does NOT reliably show the `SelectItem` children
text in the trigger. When a value like `in_person` is set, the trigger
displays the raw value `in_person` instead of `In Person`.

This is a known Base UI behaviour — `SelectValue` needs the dropdown to
have been rendered (opened) at least once to resolve the display text
from `SelectItem` children.

---

## The Fix — Always render display text yourself

When the `value` prop differs from what the user should see (e.g.
`in_person` vs `In Person`), map the value to a label inside
`SelectValue` children:

```tsx
<Select
  value={form.location_type}
  onValueChange={(v) => v && update("location_type", v)}
>
  <SelectTrigger>
    <SelectValue>
      {form.location_type === "in_person" ? t`In Person`
        : form.location_type === "online" ? t`Online`
        : t`Phone`}
    </SelectValue>
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="in_person">{t`In Person`}</SelectItem>
    <SelectItem value="online">{t`Online`}</SelectItem>
    <SelectItem value="phone">{t`Phone`}</SelectItem>
  </SelectContent>
</Select>
```

## When you DON'T need to do this

If the `value` is already human-readable (e.g. `"free"`, `"starter"`,
`"10"`, `"25"`), plain `<SelectValue />` is fine — the raw value looks
the same as the label.

---

## Rules

1. **Never change `value` to match display text.** The value must match
   the DB constraint. Changing `in_person` to `In Person` breaks the
   CHECK constraint.

2. **Use children, not placeholder.** `placeholder` only shows when
   nothing is selected. If a default value is set, placeholder is
   ignored and the raw value shows through.

3. **Keep the mapping inline.** A simple ternary inside `SelectValue`
   children is enough. No need for a lookup table or helper function
   unless there are many options.

4. **Always use `t` backticks for i18n.** Display labels go through
   Lingui: `` t`In Person` `` not `"In Person"`.
