# packages/ui

The UI kit, in two sections:

| Folder | Holds | Import |
| --- | --- | --- |
| `primitives/` | Stock shadcn/ui components on **Base UI** (the `base-nova` style in `components.json`), under the names shadcn ships | `~ui/primitives/button` |
| `shared/` | Grmlin's own parts, all named `shared-*`: the fullscreen dialogs, the confirm dialog, loading, save feedback, the theme | `~ui/shared/shared-loading` |
| `lib/`, `hooks/` | `cn()`, `formatCents()`, `t()`, and a few hooks | `~ui/lib/utils` |

```tsx
import { Button } from "~ui/primitives/button"
import { SharedLoading } from "~ui/shared/shared-loading"
import { cn } from "~ui/lib/utils"
```

**It knows nothing about the app**: no imports from `~/`, `~grmcore/` or `~neon/` (the module check
enforces it). Product-specific bits come in through props or `<UiBrand logo={…}>` (app/root.tsx).
That keeps it liftable into its own package (Grmlin UI, ui.grmlin.org).

## Grmlin's own parts (`shared/`)

| File | What |
| --- | --- |
| `shared-fullscreen-dialog.tsx`, `-large.tsx` | The one dialog pattern (see below and `SHARED-FULLSCREEN-DIALOG.md`) |
| `shared-dialog-layout.tsx` | Body, heading, sticky-footer form and confirm body for those dialogs |
| `shared-confirm-dialog.tsx` | `useConfirm()`: a promise-based confirm, in place of `window.confirm()` |
| `shared-loading.tsx` | `SharedLoading`: the one loading state (waiting, offline, stuck with Try again). `fullPage` for a whole page |
| `shared-save-feedback.tsx` | The full-page save answer: green tick, amber, red cross. `useSaveFeedback()`, `useSaveFlash()` |
| `shared-section-card.tsx` | `Section`: every card, with its header row, rows and empty state |
| `shared-status-badge.tsx` | `StatusBadge`: a status with a coloured dot |
| `shared-theme-toggle.tsx` | Light and dark: `ThemeScript`, `ThemeToggle`, `useTheme()` |
| `shared-brand-provider.tsx` | `<UiBrand>`: the product's logo for the kit's parts |
| `shared-mini-close-button.tsx` | The thumb-reach close button for phones |
| `lib/money.ts` | `formatCents()`: the only place money (integer cents) becomes a display amount |
| `lib/i18n.ts` | `t()`: every message these parts show, in one list |

New parts follow the file-name rule: `shared-{noun}-{does}.tsx` (docs.grmlin.org/project-layout).

## Adding a component

```bash
bunx shadcn add <name> --path packages/ui/primitives     # a stock shadcn component (Base UI)
bunx shadcn add @grmlin/<name> --path packages/ui/shared # one of Grmlin's own, from Grmlin UI
```

Always pass `--path`: the CLI can't resolve the `~ui` alias by itself and would create a folder
literally called `~ui`. Then give it Grmlin's look (below).

## Grmlin's look on stock components

The stock components are shadcn's; Grmlin changes a few classes so they match the rest of the app
(the theme itself is in `app/app.css`):

| Part | Grmlin's change |
| --- | --- |
| Fields (input, textarea, select, native select, combobox, input group) | `rounded-md border-transparent bg-background shadow-xs hover:bg-muted`, 13px text: an edge drawn by a hairline shadow, no border line |
| Pop-ups (menus, popover, hover card, select list) | No `ring-1 ring-foreground/10`; `shadow-lg` |
| Dialogs | `shadow-2xl`, titles `font-heading` |
| Buttons | Primary and destructive get a soft top shine (`bg-linear-to-b from-white/12`) and `shadow-xs`; outline is `bg-card shadow-xs`; `rounded-md` |
| Cards, tables, badges, labels | Card `rounded-lg shadow-sm` with its own `--card-px`; table cells `h-12 px-3`, first/last `pl-6`/`pr-6`; secondary badge `bg-muted`; labels 12px |
| Sidebar | Mobile opens in `SharedFullscreenDialog`, not a sheet |

## Dialogs: the rule

- **`SharedFullscreenDialog` for almost everything**: forms, pickers, help, confirmations. Use
  **`SharedFullscreenDialogLarge`** for genuinely wide content: tables, multi-column forms.
  Full-screen on phones, a centred box on desktop, the back button closes them.
  See `SHARED-FULLSCREEN-DIALOG.md`.
- **No sheets.** Side sheets don't work well on phones, so there's no `sheet.tsx`.
- **`Drawer` (a bottom drawer that slides up) only for a mobile-app feel**: the PWA and Capacitor
  builds, on phones. Never on desktop, and never instead of the fullscreen dialog in the web app.
- `dialog.tsx` and `alert-dialog.tsx` stay for the parts built on them (the command palette);
  don't use them directly. Ask for confirmation with `useConfirm()` from `~ui/shared/shared-confirm-dialog`.

## Base UI: what's different from Radix

| Radix (old) | Base UI (now) |
| --- | --- |
| `<Button asChild><Link to="/x">Go</Link></Button>` | `<Button render={<Link to="/x" />} nativeButton={false}>Go</Button>`. With `nativeButton={false}` the link stays a link: it only looks like a button |
| `<DropdownMenuTrigger asChild><Button …/></DropdownMenuTrigger>` | `<DropdownMenuTrigger render={<Button …/>}>…</DropdownMenuTrigger>` |
| `<DropdownMenuItem onSelect={…}>` | `onClick={…}` (it fires for keyboard too) |
| A menu item that renders a `<button>` (a form submit) | Add `nativeButton`: `<DropdownMenuItem nativeButton render={<button type="submit" />}>` |
| `<DropdownMenuLabel>` anywhere in the menu | Inside a `<DropdownMenuGroup>`, or Base UI throws "MenuGroupContext is missing" |
| `w-(--radix-dropdown-menu-trigger-width)` | `w-(--anchor-width)` |
| `data-[state=open]:…` | `data-open:…`, or `data-popup-open:…` on a trigger |
| `<Accordion type="single" collapsible>` | `<Accordion>` (one open at a time is the default; `multiple` for more) |
| `onValueChange={setValue}` on `Select` | `onValueChange={(v) => v && setValue(v)}` (Base UI passes `string \| null`) |

### Selects show the label, not the value

Base UI's `SelectValue` shows the raw value (`in_person`) until the list has been opened once. When
the value isn't what people should read, give the label yourself:

```tsx
<Select value={status} onValueChange={(v) => v && setStatus(v)}>
  <SelectTrigger>
    <SelectValue>{STATUSES[status].label}</SelectValue>
  </SelectTrigger>
  <SelectContent>…</SelectContent>
</Select>
```

- Never change `value` to the display text: values match the database.
- Use children, not `placeholder` (placeholder only shows when nothing is selected).
- A function works too: `<SelectValue>{(v) => roleLabel(v)}</SelectValue>`.
- When the value already reads well (`"spa"`, `"netlify"`, `"10"`), plain `<SelectValue />` is fine.
