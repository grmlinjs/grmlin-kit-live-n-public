# iOS / Android UI sizing — measured from `zbox/react-native/evento-main`

Reference numbers for the field-worker mobile app, taken from a professionally built
React Native app that ships on both stores. **Colour is deliberately out of scope** —
this is about radius, size, spacing, type and touch targets.

Evento is NativeWind (Tailwind for React Native). In RN a Tailwind unit is a **dp/pt**,
not a CSS px — so `py-3` is 12dp of real padding on the device. The numbers below are
therefore directly comparable to our web px.

---

## ⚠ THE HEADLINE — our controls are too small for a phone

Apple HIG requires **44×44pt**. Material requires **48×48dp**. Evento's default button
and input clear both. Ours do not.

| Control | Evento | tarmpro web | Verdict |
|---|---|---|---|
| Button (default) | `py-3` ≈ **44pt** | `h-9` = **36px** | ⚠ 8px under Apple, 12 under Material |
| Button (small) | `py-2` ≈ **36pt** | `h-8` = **32px** | ⚠ both under |
| Button (large) | `py-5` ≈ **60pt** | `h-10` = **40px** | ⚠ under |
| Text input | `h-14` = **56dp** | `h-9` = **36px** | ⚠ **20px short** |
| Select | `h-14` / `h-16` | `h-9` | ⚠ same gap |
| Tab bar row | `h-[48px]` | varies | — |
| List row | `py-4` ≈ **48dp+** | varies | — |

**This is the single biggest finding.** A 36px control is comfortable with a mouse and
hostile with a gloved thumb in daylight. Our sizes are shadcn web defaults, which were
never aimed at a phone in a work van.

Do NOT fix this by globally bumping `h-9` → `h-11`: it would inflate every dense desk
screen (dispatch board, tables, calendar) where 36px is correct. The fix is a
**mobile-first size ramp** — see "What to do" at the end.

---

## Radius — the house style is much rounder than ours

| Element | Evento | tarmpro |
|---|---|---|
| Button | `rounded-full` **(default)** | `rounded-4xl` (≈1.3rem, near-pill) ✅ close |
| Chip / badge | `rounded-full` **always** | `rounded-full` ✅ |
| Input | `rounded-xl` (12) | `rounded-4xl` ⚠ we are rounder |
| Select | `rounded-xl` / `rounded-lg` | `rounded-4xl` ⚠ |
| Card | `rounded-3xl` **(default)** | `rounded-xl` ⚠ **we are much squarer** |
| Icon tile (list row) | `rounded-2xl` | — none |
| Selectable card | `rounded-2xl` | — none |
| Avatar | `rounded-full` | `rounded-full` ✅ |

**The pattern:** pill for anything you press, `2xl`/`3xl` for anything that contains
content. We match on pills and are noticeably squarer on containers.

---

## Type scale

Evento sets **no custom scale** — stock Tailwind, with `Outfit` as the family.

| Role | Evento | tarmpro |
|---|---|---|
| Screen/header title | `text-lg font-bold` (18) | `text-2xl` (24) |
| List row title | `text-base font-semibold` (16) | varies |
| Body / input text | `text-base` (16) | `--text-base` = **15px** on phone |
| Secondary / meta | `text-sm` (14) | `text-sm` (14) ✅ |
| Caption / description | `text-xs opacity-60` (12) | `text-xs` (12) ✅ |
| Tab bar label | `text-[9px]` | — |

⚠ **`text-[9px]` on the tab bar is below Apple's 11pt floor.** Evento does it and ships;
it works because the icon carries the meaning and the label is a hint. **We should not
copy it** — we already set an 11px hard floor, and a 9px label is exactly the kind of
thing that draws a review comment. Noted here so nobody "matches Evento" later.

Our 15px body is one step tighter than Evento's 16. Defensible for a data-dense trade
app, but worth knowing we are the outlier.

---

## Spacing — one global unit

```js
spacing: { global: '24px' }   // tailwind.config.js
```

`px-global`, `pt-global`, `mb-global`, `mr-global` — **24px** everywhere: screen gutters,
scroller padding, footer padding, header gutters. One number, used relentlessly.

Worth stealing. We have no equivalent constant; our gutters are ad hoc per screen.

Component-internal padding:

| Element | Evento |
|---|---|
| Card `sm/md/lg/xl` | `p-2` / `p-4` / `p-6` / `p-8` |
| Button horizontal | `px-4` (all sizes) |
| List row | `py-4` `px-4` (md) · `py-2.5` `px-2` (sm) · `py-6` `px-6` (lg) |
| Action-sheet row | `py-3 px-2` |
| Input | `px-3` |
| Select (label-inside) | `px-global` (24) |

---

## Chips — the full ramp

Always `rounded-full`. Selected = filled highlight + white text; unselected = `bg-secondary`.
Optional `bordered`.

| Size | Padding | Text | Icon | Image |
|---|---|---|---|---|
| `xs` | `px-1.5 py-0.5` | `text-xs` | 12 | 16 |
| `sm` | `px-2 py-0.5` | `text-xs` | 14 | 18 |
| `md` | `px-3 py-1` | `text-sm` | 16 | 20 |
| **`lg` (default)** | `px-4 py-1.5` | `text-base` | 16 | 24 |
| `xl` | `px-5 py-2` | `text-lg` | 20 | 28 |
| `xxl` | `px-6 py-2.5` | `text-xl` | 24 | 32 |

⚠ Note the **default is `lg`** — `px-4 py-1.5` with 16px text. Our badges are far
smaller. Evento's small sizes exist but are not the default, which is the opposite of
our habit.

Card badge (overlay): `px-2 py-1 rounded-full text-xs font-medium`.

---

## Avatars

| | xxs | xs | sm | md | lg | xl | xxl |
|---|---|---|---|---|---|---|---|
| Size | 28 | 32 | 40 | **48** | 64 | 80 | 96 |

Default `md` = 48. Always `rounded-full`.

---

## Icons

| Context | Size |
|---|---|
| Button small / medium / large | 16 / 18 / 20 |
| Chip | 12–24 (see ramp) |
| Input right icon (eye, clear) | 20 |
| Bottom tab bar | 24, `strokeWidth` 2 → **2.5 when active** |
| Header actions | ~24 in a `h-7 w-7` box |

**Stroke weight as the active state** is a nice touch we don't do — heavier stroke reads
as "selected" without needing colour, which survives colour-blindness and glare.

---

## Tabs

- Row height **`h-[48px]`**, `border-b border-border`
- Active indicator: `absolute bottom-0 h-[2px] w-full bg-highlight`
- Label `text-base`, active gets `text-highlight`
- Scrollable variant `px-4` per tab; fixed variant `flex-1 px-3`

## Bottom tab bar

- Icon 24, label `text-[9px] mt-px` (⚠ see type note above)
- Badge dot `w-3 h-3 rounded-full bg-red-500 -top-1 -right-1.5`
- Avatar tab: `rounded-full border-2`, `border-highlight` when focused

## List rows (`ListLink`)

- `py-4 px-4`, leading icon tile **`h-12 w-12 rounded-2xl bg-secondary`**
- Title `text-base font-semibold`, description `text-xs opacity-60`

The 48×48 icon tile is doing double duty: it's a visual anchor **and** it forces the row
to at least 48dp, so the touch target is correct by construction rather than by a height
someone has to remember.

## Inputs

- Classic: `h-14` (56), `rounded-xl`, `px-3`, `border`, `bg-secondary`
- Multiline: `h-36` (144), `pt-4`, `textAlignVertical: top`
- Label above: `mb-2 font-medium`
- Error: `text-red-500 text-xs mt-1`
- Right icon: 20px, absolute `right-3` (classic) / `right-5`
- Variants: `classic` · `underlined` (animated float label) · `label-inside` · `inline`

`label-inside` is worth noting: label sits `absolute top-2 left-3 text-xs opacity-60`
inside a `h-16` field. Saves a whole label row per field on a long form.

## Borders

```
light: rgba(0, 0, 0, 0.15)
dark:  rgba(255, 255, 255, 0.15)
```

A **translucent** border, not a solid grey — so it sits correctly on any surface. Ours
are solid tokens; theirs adapt. Cheap win.

---

## What to do — ranked, nothing done yet

1. **Touch targets.** The 36px default is the real problem. Options: a `touch` size
   variant on Button/Input used on mobile surfaces, or a breakpoint-driven ramp
   (`h-9 md:h-9` → `h-11 md:h-9`). Needs a decision before any code.
2. **A `global` spacing constant** (24px) for screen gutters. We have none.
3. **Card radius** — `rounded-xl` → `2xl`/`3xl` on mobile surfaces if we want the
   modern-app feel. Purely cosmetic; safe.
4. **Input radius** — we are rounder than Evento (`4xl` vs `xl`). Deliberate? Decide.
5. **Icon tile pattern** for list rows (`h-12 w-12 rounded-2xl`) — solves touch height
   and hierarchy in one move.
6. **Translucent borders** instead of solid.
7. **Stroke weight as an active state** on nav icons.

### Do NOT copy
- `text-[9px]` tab labels — below our 11px floor, store-review risk.
- Evento has **no dedicated dense/desktop mode**. It is phone-only, so it can afford one
  large size everywhere. tarmpro is both, and the dispatch board genuinely needs density.
  Any change here has to be **additive for mobile**, never a global replacement.
