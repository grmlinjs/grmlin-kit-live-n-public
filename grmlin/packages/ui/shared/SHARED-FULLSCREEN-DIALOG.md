# SharedFullscreenDialog — Usage Guide

> The go-to dialog for any flow that needs a focused surface: full-screen on
> mobile, a centered modal on desktop. Every consumer follows the same pattern.

There are **two sizes**, sharing one implementation:

| Component | File | Desktop box | Content | Use for |
|---|---|---|---|---|
| `SharedFullscreenDialog` | `shared-fullscreen-dialog.tsx` | ~843px × 80dvh | `max-w-md` (single column) | Most flows — a form, a picker, a help doc |
| `SharedFullscreenDialogLarge` | `shared-fullscreen-dialog-large.tsx` | ~1152px × 88dvh | up to you (multi-column) | Genuinely wide content: multi-column forms, a table, side-by-side detail |

Below desktop (< 1024px) both are identical: full-screen. Pick **standard**
unless the content is actually wide — a single column of fields does not need
the large box.

---

## What it is

`packages/ui/shared/shared-fullscreen-dialog.tsx` (import from `~ui/shared/shared-fullscreen-dialog`)

A responsive dialog shell that handles:
- Full-screen on phone / tablet / laptop, centered modal on desktop (>= 1024px)
- **Your logo** in the header (from `<UiBrand>` in `app/root.tsx`) + a soft destructive-tinted close badge
- Android / iOS back-button closes the dialog
- Thumb-reach mini close button, fixed bottom-right, at every breakpoint

You provide the **trigger** and the **body content**. The shell owns the chrome
(header, overlay, animation, close buttons, history).

---

## Props (identical for both sizes)

| Prop | Required | Description |
|------|----------|-------------|
| `open` | Yes | Controlled open state |
| `onOpenChange` | Yes | Called when the dialog opens/closes |
| `trigger` | Yes | The element that opens the dialog |
| `children` | Yes | Body content rendered inside the shell |
| `historyKey` | No | Unique key for the pushState back-button entry |
| `triggerClassName` | No | Class on the trigger wrapper (`"hidden"` for programmatic) |
| `triggerLabel` | No | Aria-label for the trigger |
| `headerContent` | No | Extra content between the logo and the close badge |

---

## Two Opening Patterns

### 1. Trigger-based (dialog owns the button)

```tsx
<SharedFullscreenDialog
  open={open}
  onOpenChange={setOpen}
  trigger={<PlusCircle className="size-4" />}
  historyKey="createDialog"
>
  {/* body */}
</SharedFullscreenDialog>
```

### 2. Programmatic (you control open state externally) — most common

```tsx
const [dialogOpen, setDialogOpen] = useState(false)

<Button onClick={() => setDialogOpen(true)}>Open</Button>

<SharedFullscreenDialog
  open={dialogOpen}
  onOpenChange={setDialogOpen}
  trigger={<span />}
  triggerClassName="hidden"
  historyKey="myDialog"
>
  {/* body */}
</SharedFullscreenDialog>
```

Always use `trigger={<span />}` and `triggerClassName="hidden"` together.

---

## Scrolling — THE IMPORTANT BIT

The dialog body is `overflow-hidden` — **it will NOT scroll on its own.** The
call site provides the scroll container:

```tsx
<SharedFullscreenDialog open={open} onOpenChange={setOpen} trigger={<span />} triggerClassName="hidden">
  <div className="h-full overflow-y-auto styled-scroll pb-32">
    <MyContentComponent />
  </div>
</SharedFullscreenDialog>
```

### The scroll wrapper recipe

```
h-full            — fill the dialog body height (required for overflow to work)
overflow-y-auto   — enable vertical scrolling
styled-scroll     — thin custom scrollbar (utility in app/styles/app.css)
pb-32             — bottom padding so content clears the fixed mini close button
```

> Note: the utility is **`styled-scroll`** (see `@utility styled-scroll` in
> `app/styles/app.css`). Not `styled-scrollbar`.

### Do NOT put scroll classes on the content component

The scroll wrapper lives **at the call site**. The content component is plain
layout — no `h-full`, no `overflow`, no scrollbar class.

---

## Content Width

### Standard — `max-w-md`

```tsx
<div className="mx-auto max-w-md space-y-6 px-4 py-6 sm:px-6">
```

`max-w-md` (28rem / 448px) keeps standard dialogs tight and consistent. If you
think you need it wider, either rethink the layout **or use the large variant**.

### Large — as wide as the content needs

The large shell gives you ~1152px. Lay the content out to use it — a wider
`max-w-*`, or a `grid grid-cols-2/3` — but still `mx-auto` and padded:

```tsx
<div className="mx-auto max-w-5xl space-y-6 px-6 py-6">
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">…</div>
</div>
```

Don't reach for the large box just to widen a single column — that's what
standard is for.

### Two established exceptions

Both are already unanimous in the codebase. Follow them; don't "fix" them.

**Help panels use `max-w-2xl` in the standard shell.** Every `*Help` component
behind a page header's ⓘ (`JobsHelp`, `QuoteHelp`, `StaffRosterHelp`, the whole
settings set) uses `mx-auto flex max-w-2xl flex-col gap-6 px-4 py-6 sm:px-6`.
672px still sits inside the standard 843px box, and prose reads better with the
extra measure than at `max-w-md`. Help is one reading column — standard shell,
`max-w-2xl` content.

**Sticky-footer forms own their own scroll.** A long form with a pinned action
bar cannot use the call-site wrapper — the wrapper would scroll the buttons away
with the fields. Those forms are the shape instead:

```tsx
<form className="flex h-full flex-col">
  <div className="styled-scroll min-h-0 flex-1 overflow-y-auto">
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6 sm:px-6">…</div>
  </div>
  <div className="flex items-center justify-end gap-2 border-t p-4">…</div>
</form>
```

and the call site passes them bare: `<SharedFullscreenDialogLarge …><MyForm /></…>`.
See `staff-edit-form.tsx`, `staff-candidate-form.tsx`. Note `min-h-0 flex-1`
rather than `h-full`, and no `pb-32` — the footer already clears the mini close
button. This is the ONLY case where the content component carries scroll classes.

### Who owns what

| Concern | Owner |
|---------|-------|
| Chrome (logo header, close, overlay, animation, back-button) | the dialog shell |
| Scrolling (`h-full overflow-y-auto styled-scroll pb-32`) | call-site scroll wrapper |
| Width, padding, spacing | content component |

---

## Full Working Examples

Standard:

```tsx
import { useState } from "react"
import { SharedFullscreenDialog } from "~ui/shared/shared-fullscreen-dialog"

function MyFeature() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <SharedFullscreenDialog
        open={open}
        onOpenChange={setOpen}
        trigger={<span />}
        triggerClassName="hidden"
        historyKey="myFeatureDialog"
      >
        <div className="h-full overflow-y-auto styled-scroll pb-32">
          <div className="mx-auto max-w-md space-y-6 px-4 py-6 sm:px-6">
            <h2 className="text-lg font-semibold">Title</h2>
            <p>Content…</p>
          </div>
        </div>
      </SharedFullscreenDialog>
    </>
  )
}
```

Large — swap the import and widen the content:

```tsx
import { SharedFullscreenDialogLarge } from "~ui/shared/shared-fullscreen-dialog-large"

<SharedFullscreenDialogLarge open={open} onOpenChange={setOpen} trigger={<span />} triggerClassName="hidden" historyKey="jobDetail">
  <div className="h-full overflow-y-auto styled-scroll pb-32">
    <div className="mx-auto max-w-5xl space-y-6 px-6 py-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">…</div>
    </div>
  </div>
</SharedFullscreenDialogLarge>
```

---

## Project notes (Base UI)

- Imports use the `~ui/` alias (never `@/`); the kit lives in `packages/ui/` and imports
  nothing from the app.
- The close badge and mini close button use the `--destructive` token, not raw
  red — they follow the theme.
- The header shows the logo passed to `<UiBrand>` (`SharedBrandLogo` in this app). Both dialogs re-theme automatically
  (light/dark, accent, doodle-agnostic — the dialog surface stays solid `bg-card`).
- Both variants are thin wrappers over one internal `FullscreenDialogBase`
  (in `shared-fullscreen-dialog.tsx`). Change shared chrome there, once.

---

## Checklist

- [ ] Standard vs large — is the content actually wide? If not, standard.
- [ ] `trigger={<span />}` + `triggerClassName="hidden"` for programmatic open
- [ ] Unique `historyKey` per dialog (avoids back-button collisions)
- [ ] Scroll wrapper `h-full overflow-y-auto styled-scroll pb-32` — at the **call site**
- [ ] Standard content width `mx-auto max-w-md`; large content laid out to use the room
- [ ] Content component is plain layout (no scroll/height classes) — unless it's a
      sticky-footer form, the one documented exception
- [ ] Confirm dialogs are top-aligned like every other one — no `justify-center`
