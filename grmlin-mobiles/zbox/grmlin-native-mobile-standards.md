# tarmpro — native mobile standards (iOS · Android · Capacitor)

**Why:** the app gets wrapped with **Capacitor** for native iOS/Android, and the PWA is
effectively the same surface. Once it's in a WebView, phone/tablet expectations are set by
Apple's HIG and Google's Material — not by the desktop browser. This doc records those
standards, measures us against them, and proposes what to add to `app/components/ui` +
`app.css`.

Researched July 2026. Sources at the foot.

---

## 1. The standards, side by side

| | **iOS (Apple HIG)** | **Android (Material 3)** | **What we adopt** |
|---|---|---|---|
| Minimum tap target | **44 × 44 pt** | **48 × 48 dp** | **48px** — take the stricter |
| Gap between targets | 8 pt typical | **8 dp minimum**, 16 dp preferred | **8px min** |
| Screen edge margins | **16 pt** (20 pt iPad) | **16 dp** | **16px** (`p-4`) ✅ already ours |
| Base grid | 8 pt | 8 dp (4 dp sub-steps) | Tailwind's 4px scale ✅ |
| Body text minimum | 11 pt caption floor | 12 sp caption floor | 12px floor ✅ already ours |
| Input text | 16 px or Safari zooms | — | 16px on mobile ✅ already ours |

**The two platforms agree far more than they differ.** 16px screen margins and an 8px
rhythm are common to both, and both are already what we use. The only real split is the tap
target — 44 vs 48 — and taking Android's 48 satisfies both.

---

## 2. Safe areas — the part that actually breaks

A modern phone has regions the OS owns: the notch / Dynamic Island / status bar at the top,
the home indicator or gesture bar at the bottom, and rounded corners + camera cutouts on the
sides in landscape. Content drawn there is clipped or untappable.

The web platform exposes these as **`env(safe-area-inset-top | right | bottom | left)`**.

### Two hard requirements

**1. `viewport-fit=cover` is mandatory.** Without it, `env(safe-area-inset-*)` resolves to
**`0px` on every device** — the variables exist but are always zero.

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

**2. Android WebView below 140 returns wrong values.** The portable pattern reads an
injected custom property first, then `env()`, then zero:

```css
padding-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
```

### Android 15+ makes this non-optional

Edge-to-edge is **enforced from Android 15 (API 35)**, and on Android 16 there is no opt-out
left — `StatusBar.setBackgroundColor()` and `overlaysWebView: false` are no-ops. An app that
doesn't handle insets will draw its own chrome underneath the system bars.

### Where the custom properties come from

The `--safe-area-inset-*` properties are injected by Capacitor's **SystemBars** plugin —
**bundled in `@capacitor/core` since 8.0.0**, with `insetsHandling: 'css'` as the default. It
reads the real insets from `WindowInsetsCompat` and writes them as CSS variables, sidestepping
the WebView bug entirely. **Nothing to install.** (8.3.x fixed some extra-padding bugs, so
≥ 8.3.2 is the version to target.)

`@capacitor-community/safe-area` is a *different* thing and we don't need it: it's for
Capacitor ≤ 7, for opting **out** of edge-to-edge, or for colouring the nav bar.

---

## 3. Where we stand

> **STATUS: everything in §4 was applied on 2026-07-25.** This section is the **after**-state.
> §4 below is kept as the reasoning and the design record — where its code samples differ from
> what shipped, **the shipped version in `app.css` wins** and the difference is flagged inline.

### ✅ Done

| | |
|---|---|
| **16px screen margins** | mobile `<main>` sets `--safe-offset-x: 1rem` — matches iOS 16pt *and* Material 16dp |
| **48px touch targets** | `extend-touch-target` adds 8px per side on coarse pointers — on the Button base, the nav rail and the languages page |
| **16px input text** | `input.tsx` / `textarea.tsx` **pin `text-[16px]`** — see the note below |
| **12px type floor** | the rule, with a documented uppercase-caption exception |
| **Corner radius pinned on mobile** | `!important` below `lg`, so a desktop choice can't leak |
| **Reduced motion** | honoured globally |
| **`viewport-fit=cover`** | `app/root.tsx` — landed together with the padding |
| **Safe-area padding** | `pt-safe` / `pb-safe` / `px-safe` on all four shells + the bottom bar |
| **Native-feel base layer** | tap-highlight, overscroll, touch-callout, scoped `user-select` |
| **WebView text auto-inflation** | `text-size-adjust: 100%` on `html` |

> ⚠️ **The input rule CHANGED after this doc was first written.** It used to be
> `text-base md:text-sm`. `--text-base` is now **15px on a phone**, so `text-base` on a field
> would *trigger* the iOS force-zoom rather than avoid it. Inputs are therefore pinned to a
> literal **`text-[16px]`**. §4b below still says "collapse to `text-base`" — **that advice is
> superseded and would reintroduce the bug.** **10 sites carry the pin as of 2026-07-26**, and
> that now covers every text-entry field in the app, hand-rolled ones included (see §4b).

### The one genuine footgun — keep this, it stays true

`viewport-fit=cover` and the safe-area padding are **one change**:

- **Without the tag:** iOS **letterboxes** — it insets the layout viewport and fills the gap
  with background-colour spacers. Content is *safe*; `env()` reads `0px` because there is
  nothing unsafe left to report. (This is why safe-area CSS appeared to "do nothing" here.)
- **With the tag and no padding:** the page goes genuinely edge-to-edge, `env()` reports real
  values, **and content hides under the notch and home indicator** — worse than the letterbox
  it replaced.

Both landed together, so we are fine. **The rule matters for the next shell**: any new
full-height container needs the safe utilities, not a bare `p-*`.

Android differs: from **API 35 (Android 15)** edge-to-edge is enforced regardless of the meta
tag, so there the insets must be handled whatever the viewport says.

---

## 4. Proposed additions

### 4.1 The viewport tag — one line, unblocks everything ✅ shipped

```html
<meta name="viewport"
      content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

`app/root.tsx`. Safe on a normal browser: the insets are `0px` there, so nothing changes until
it's in a WebView.

### 4.2 Safe-area utilities in `app.css` ✅ shipped — but NOT in the shape first proposed

Rather than the `tailwindcss-safe-area` package, three `@utility` rules keep it dependency-free
and consistent with how `extend-touch-target` and `styled-scroll` are already done.

> ⚠️ **The first draft of this section proposed bare-inset utilities plus a separate
> `pb-safe-offset`. That shape is WRONG and was never shipped** — a bare `px-safe` next to
> `p-4` **replaces** `padding-left/right` instead of adding to it, and the side insets are
> `0px` on a phone in portrait, so the element silently loses its 16px side margin. Every
> utility folds the offset in, and there is no `pb-safe-offset`. **This is what's in
> `app.css` — copy from here, not from memory:**

```css
/* Read the injected custom property FIRST (Capacitor's SystemBars plugin writes it,
   because Android WebView < 140 returns wrong values from env()), then env(), then 0.
   Each is `inset + offset` so it can never delete padding you meant to keep. */
@utility pt-safe {
    padding-top: calc(var(--safe-area-inset-top, env(safe-area-inset-top, 0px))
                      + var(--safe-offset-top, 0px));
}
@utility pb-safe {
    padding-bottom: calc(var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px))
                         + var(--safe-offset-bottom, 0px));
}
@utility px-safe {
    padding-left:  calc(var(--safe-area-inset-left,  env(safe-area-inset-left,  0px))
                        + var(--safe-offset-x, 0px));
    padding-right: calc(var(--safe-area-inset-right, env(safe-area-inset-right, 0px))
                        + var(--safe-offset-x, 0px));
}
```

Offsets default to `0`, so each utility is safe used alone. **Set the offset instead of
pairing a `p-*` class on the same axis**; a `p-*` on a *different* axis is fine.

**Two INSET utilities join them (added 2026-07-27): `top-safe` and `bottom-safe`.** Same
chain, same offsets — for absolute/fixed chrome rather than padding.

> **Why padding can't do that job:** an absolutely-positioned element resolves `top` /
> `bottom` against its containing block's **padding box**, so `pt-safe`/`pb-safe` on the
> parent does **not** move it — the child just overlaps the padding. A floating close
> button needs the inset set on itself.

### 4.3 Native-feel base layer in `app.css`

```css
@layer base {
  html {
    /* no grey flash box on tap — the single biggest "this is a website" tell */
    -webkit-tap-highlight-color: transparent;
    /* no rubber-band bounce revealing the page behind the app */
    overscroll-behavior: none;
  }
  /* Chrome (nav, buttons, labels) is not selectable text — matches native.
     CONTENT and inputs stay selectable: a tradie must be able to copy an
     address or a phone number out of a job. */
  @media (pointer: coarse) {
    body { -webkit-touch-callout: none; }
    button, [role="button"], nav, [data-slot="badge"] {
      -webkit-user-select: none; user-select: none;
    }
    input, textarea, [contenteditable] {
      -webkit-user-select: text; user-select: text; -webkit-touch-callout: default;
    }
  }
}
```

> **The `user-select` trap:** applying `user-select: none` broadly is the standard advice and
> it breaks text inputs — you can't position a cursor or select to edit. Scope it to chrome
> and explicitly restore `text` on inputs, as above.

### 4.4 Where the utilities went ✅ shipped

| Surface | What it carries now |
|---|---|
| `shell-mobile.tsx` root | `pt-safe` — clears the notch / Dynamic Island / status bar |
| `shell-mobile.tsx` `<main>` | `px-safe pb-safe pt-4`, with `--safe-offset-x: 1rem` and `--safe-offset-bottom: 6rem` set inline. **No `p-4`** — that's the trap in §4.2 |
| `shell-bar-bottom.tsx` | `pb-safe px-safe`, replacing the old inline `env()` style (the utility also reads the custom property, so Android WebView < 140 works) |
| `shell-sidebar` / `shell-header` | `pt-safe px-safe` on the outer container — defensive, `0px` in portrait |
| `shared-fullscreen-dialog.tsx` box | `pt-safe pb-safe px-safe` — **unconditional**, not gated on `layout` |
| `shared-mini-close-button.tsx` | `bottom-safe` + `--safe-offset-bottom: 0.75rem` |
| `ui/sheet.tsx` | per-side, on an inner wrapper — see below |

> **The shells were done 2026-07-25; these three were not, and were found by audit on
> 2026-07-27.** The gap was in the reasoning, not the execution: "the shells are padded"
> is not the same as "the screen is padded". **`SharedFullscreenDialog` covers the entire
> screen below `lg` (43 call sites) and had none of it** — its header sat under the notch,
> and `SharedMiniCloseButton` was `fixed bottom-3`, i.e. on the home indicator, which is
> the exact strip a swipe-up gesture starts from.
>
> **The rule that catches the next one: anything `fixed` or `inset-0` needs the safe
> utilities, not just the shells.** A shell is not the only thing that reaches an edge.

Three details worth carrying forward:

- **The dialog's padding is unconditional**, not `layout !== "desktop"`. Insets are `0px`
  in a desktop browser so it costs nothing there, and gating it would leave the **first
  paint unpadded** — `useDialogLayout` starts at `"desktop"` and corrects in an effect.
- **The sheet's padding is on an inner wrapper, not the popup.** All three call sites pass
  `p-0` so their own panel fills the drawer edge to edge; padding utilities on that same
  element would fight it. The wrapper keeps the flex column intact (`SheetFooter`'s
  `mt-auto` still works) and leaves the close button a direct child, which
  `ui/sidebar.tsx` targets as `[&>button]:hidden`.
- **Per-side, never blanket.** `pt-safe` on a **bottom** sheet would add ~47px of dead
  space at its top. Only the edges a sheet actually touches get padding; `px-safe` is on
  every side because it's `0px` in portrait and covers the landscape cutout.

### 4.5 Component-level, in `app/components/ui`

- **Nothing needs a new variant.** `extend-touch-target` on the Button base already meets the
  48dp bar on coarse pointers, and inputs already dodge the iOS zoom.
- **One gap:** our smallest sizes — `xxs` (h-5, 20px) and `xs` (h-6, 24px) — reach only 36/40px
  even with the extension. They're dense in-row controls, which both platforms permit in
  tables, but **they should not be used as a primary action on a phone**. Worth stating as a
  rule rather than changing the sizes.
- ~~**Sheet/dialog bottom padding** should pick up `pb-safe`~~ — **done 2026-07-27**, and it
  needed the fullscreen dialog too. §4.4.

---

## 4b. One size everywhere — not "phone size / desktop size"

**The principle:** a control should not change size by device. One size that works on a phone
works on a desktop; the reverse is not true, so design to the phone and let desktop inherit.

Audited: **the app is already 99% there.** The original audit found only **9 type-size splits**,
in two patterns. **Both are now resolved — there are zero responsive type splits left.**

| Split | Where | What actually happened |
|---|---|---|
| `text-base md:text-sm` | inputs / textareas (7×) | **pinned to `text-[16px]`** — see below |
| `text-xl md:text-2xl` | page-header `h1` (2×) | **collapsed to `text-2xl`** ✅ |

> ⚠️ **This section originally said "collapse the input split to `text-base`". Do NOT do
> that.** It was correct when `text-base` meant 16px. `--text-base` is now **15px on a phone**
> (16px from `lg`), so `text-base` on a field sits *below* the iOS threshold and force-zooms
> the page on focus — the exact bug the split existed to prevent. Inputs carry a literal
> **`text-[16px]`**, which is deliberately off the semantic scale so it can't be "tidied" back
> on by a later refactor.

**But keep responsive CONTAINER margins.** `p-4 md:p-6` and `sm:px-6` (74 uses) are not the
same thing — **both platforms specify a larger margin on tablets** (iOS 16pt phone → 20pt
iPad; Material 16dp compact → 24dp medium). A container breathing more on a bigger screen is
the standard; a *control* resizing is the anti-pattern.

> **The rule:** responsive **layout** = correct. Responsive **type and control sizes** = avoid.

**Known exception — 14 × `size-8 sm:size-9`** on the tiptap toolbar buttons, plus one
`h-5 sm:h-6` wordmark. These are responsive *control* sizes, i.e. the anti-pattern above. They
are left alone because the documents editor is a **desktop-only surface today**; if it ever
becomes a real phone surface they collapse to `size-9`. Recorded so it's a decision, not a miss
— the original audit counted type only and never saw them.

### Hand-rolled fields — six textareas, and the inputs nobody counted

Six `<textarea>` elements duplicate `ui/textarea.tsx`'s class string instead of using the
primitive: `customer-form`, `staff-dialog-status`, `staff-candidate-form`,
`staff-candidate-item-form`, `routes/staff/interview`, and **`jobs/job-field-inline`**.

> **`job-field-inline` was missing from the original list, and it was the only one without the
> 16px pin** — it shipped at `text-sm`, on both a textarea *and* an input, both with
> `autoFocus`, on the job detail screen. So every inline field edit on a phone force-zoomed the
> page and never zoomed back. Fixed 2026-07-26.

**⚠️ That fix was incomplete, and the reason is the lesson.** A third pass on 2026-07-26 found
two more, because **this list only ever enumerated hand-rolled `<textarea>`s — never hand-rolled
`<input>`s.** A file got audited if it contained a textarea. Both misses were inputs:

| Where | Status when found |
|---|---|
| `jobs/job-field-inline` → **`InlineMoney`** | **LIVE.** Its own class string, so pinning `InlineText`'s shared string fixed nothing here. Rendered on the job detail screen via `job-document`. `inputMode="decimal"` is **not** an exemption — iOS zooms on any focused field under 16px, number pad or not |
| `quote/quote-document` → **`EditableTitle`** | Latent — nothing passes `onTitleChange`, so it was unreachable. Pinned before it ships |

Both are pinned now.

> ⚠ **THE "COUNT IS THE AUDIT" LINE THAT USED TO BE HERE WAS WRONG, AND WRONG IN THE
> DANGEROUS DIRECTION.** It said *"10 `text-[16px]` sites = every text-entry field in the
> app; if that number drops, something got tidied."* By 3 Aug 2026 the count was **19** and
> the "every field" claim had been false for some time — a stale invariant that tells the
> next audit to trust a number instead of looking. **Count the offenders, not the fixes.**

### The audit that actually works: ZERO fields override the pin

A `text-[16px]` count only ever grows, so it proves nothing. What is checkable is the
opposite — **no `<Input>` or `<Textarea>` may set a font size in its `className` at all**,
because the primitive already pins 16px and any `text-*` there silently overrides it:

```bash
# Every <Input>/<Textarea> whose className sets a font size. Expect exactly one (below).
rg -U --pcre2 '<(Input|Textarea)\b(?:(?!/?>)[\s\S])*?className=(?:"[^"]*|\{cn\([^)]*)\btext-(base|sm|xs)\b' app
```

**`text-base` is the trap, not just `text-sm`.** `--text-base` is **15px on a phone**, so
the tidy-looking choice sits *under* the threshold and force-zooms. Swept 3 Aug 2026:
term-picker had six search fields at `text-base` doing exactly that.

### The one deliberate exception, and why it is a decision not a miss

| Where | Why it stays |
|---|---|
| `shared/tiptap/extensions/image.tsx` → **image caption** (`text-sm`) | The small muted size **is the caption's design inside the document**, so raising it changes how a document looks. Its two neighbours in the same file (image URL, alt text) were plain form fields with no design intent and were fixed. `/documents` is reachable on a phone — it is **not** gated — so this is live, not hypothetical. |

Anything else that grep finds is a bug.

> **That is the argument for the primitive, in three bugs:** every hand-rolled field is a place
> the platform rule has to be remembered by hand, the miss is invisible on desktop, **and one
> component fixed is not one file fixed** — a file can hold several fields with separate class
> strings. They should all use `<Textarea>` / `<Input>`.

---

## 4c. Native capability plugins — what we need, and what can break

All of Notifications, Geolocation and Camera are **first-party official** Capacitor plugins.
Nothing exotic is required.

| Need | Plugin | Permission cost | Risk |
|---|---|---|---|
| **Camera** (job photos) | `@capacitor/camera` | iOS: `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`, `NSPhotoLibraryAddUsageDescription` · Android: camera + media | **Low** — mature, has a web fallback |
| **Geolocation** (site check-in) | `@capacitor/geolocation` | iOS: `NSLocationWhenInUseUsageDescription` · Android: `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` | **Low** foreground · **HIGH** background |
| **Local notifications** (reminders) | `@capacitor/local-notifications` | Android 13+: `POST_NOTIFICATIONS` | **Low — no server needed** |
| **Push notifications** (server-driven) | `@capacitor/push-notifications` | Firebase `google-services.json` + APNs entitlement | **Medium** — needs real infrastructure |
| **Haptics** (tap feedback) | `@capacitor/haptics` | **none** | **Very low** — see below |
| Click **sounds** | — | — | **Don't. See below.** |

### Local vs Push — an important distinction

**Local notifications need no server at all.** "Job starts in 30 minutes", "quote expires
tomorrow" — all schedulable on-device. **Push** requires a Firebase project, an APNs
certificate, and a backend to send from. If a reminder can be computed on the device,
`local-notifications` gets the feature with a fraction of the moving parts.

Deployment gotcha worth knowing: if `GoogleService-Info.plist` isn't added to **Build Phases →
Copy Bundle Resources**, the app **crashes or fails silently at runtime** rather than erroring
at build time.

### Background geolocation is the one to avoid

Foreground geolocation (`getCurrentPosition` while the user is looking at the app) is
routine. **Background** location is a different animal: it needs a separate community plugin,
`NSLocationAlwaysAndWhenInUseUsageDescription`, a persistent notification on Android 13+, is a
significant battery drain, and is a common cause of **App Store review rejection** without a
compelling justification. If the requirement is "which site was the worker at", capture a
location **at check-in on a user action** — foreground only.

### Haptics: yes. Click sounds: no.

**Haptics** is close to an ideal dependency — **no permissions**, and on a device with no
Taptic Engine or vibrator *"the API calls will resolve without performing any action."* It
no-ops instead of throwing, so it cannot break the web build or the PWA.

**Click sounds fail on their own merits**, before we even get to taste:

1. **iOS suspends `AudioContext` until a user gesture** — the first sounds are silent, and
   the standard workaround is an unlock hack playing a silent buffer.
2. **The iOS silent switch cannot be overridden from a WebView.** A native app configures
   `AVAudioSession`; a web app can't. Phone on silent → no sound, ever.
3. A tradie on a noisy site with the phone in a pocket will never hear it anyway.

So a click sound is unreliable on the platform, unreliable in context, and adds an unlock
hack to the startup path — the textbook "bell and whistle that can break the app".
**Use `Haptics.impact()` for tap feedback instead**: works on silent, no permission, no
unlock, degrades to nothing on desktop.

### The general rule this suggests

Prefer capabilities that **degrade to a no-op** rather than ones that need a permission
prompt, a server, or a startup unlock. Haptics, Network status, Preferences and Share all
degrade silently. Push, background location and audio all have a failure mode that reaches
the user.

---

## 4d. Scrollers — the utility that looks right and fails in the WebView

Found 2026-08-06 while sweeping the horizontal chip rows. Two separate traps, both
invisible in a desktop browser and both real once wrapped.

### ⚠ TRAP 1 — `scrollbar-none` does not hide the scrollbar on iOS or Android

shadcn's `tailwind.css` ships `scrollbar-none`, so any shadcn component you add arrives
using it. What it compiles to, from our own build output:

```css
.scrollbar-none { scrollbar-width: none }
```

`scrollbar-width` is the **standard-only** property — Chrome 121+, Safari 18.2+. It has
no `::-webkit-scrollbar` rule at all.

Capacitor 8 runs on **WKWebView (WebKit)** on iOS and **Android System WebView (Blink)**
on API 24+. Both are webkit-prefixed engines, and on the older end of that range the
standard property is not supported. So `scrollbar-none` hides nothing in the wrapped app
while looking perfect on the developer's Mac.

**Always use `no-scroller`** (`app/styles/app.css`):

```css
@utility no-scroller {
  -ms-overflow-style: none;                      /* legacy Edge */
  scrollbar-width: none;                         /* standard */
  &::-webkit-scrollbar { display: none }         /* ← the one that does the work */
}
```

The webkit rule is what actually fires in both native WebViews. `no-scroller` covers all
three; `scrollbar-none` covers one.

### ⚠ TRAP 2 — a horizontal scroller rubber-bands the whole page on iOS

Swipe to the end of a chip row inside a vertically scrolling page and WKWebView chains
the leftover gesture to the parent. The entire screen bounces sideways. It reads as the
page coming loose from the app, and it is the single most "this is a website" thing a
native user will notice.

**Pair every horizontal scroller with `overscroll-x-contain`.** Supported in WKWebView
16+; a no-op where unsupported, so it is free to add.

```jsx
<div className="flex no-scroller gap-1 overflow-x-auto overscroll-x-contain px-1">
```

### The rule

> **Horizontal scroller → `no-scroller overflow-x-auto overscroll-x-contain`.**
> Never `scrollbar-none`. Never bare `overflow-x-auto`.

### Where this already applies

| Surface | |
|---|---|
| Jobs status-filter chips | `jobs-view.tsx` |
| Dispatch tab strip | `dispatch-op-header.tsx` (`TAB_STRIP`) |
| Term-picker tabs | `term-picker.tsx` |
| Attachment row | `ui/attachment.tsx` |
| Editor toolbar | `editor-toolbar.tsx` — **exempt**, uses `scroller-thin` (a deliberate 3px bar) |

### Two related notes

- **`overflow-x-auto` also sets `overflow-y: auto`.** Per spec, a non-`visible` value on
  one axis forces the other to `auto` — so a horizontal strip silently gains a vertical
  scrollbar. `dispatch-op-header.tsx` documents this; the fix is an explicit
  `overflow-y-hidden`.
- **Vertical scrollers are a different question.** Dialog bodies and help panels use
  `styled-scroll` on purpose — a long scrolling body SHOULD show its position. Do not
  sweep those to `no-scroller`; hiding the bar there removes real information.

---

## 5. When Capacitor actually lands

Capacitor is **not installed yet** — nothing in `package.json`. Current stable is **8.4.2**
(9.0 is in alpha). Checked 2026-07-26.

1. Install **Capacitor ≥ 8.3.2**. 8.0.0 introduced the inset handling; 8.3.x fixed
   extra-padding bugs. Anything current is fine.
2. **You do NOT need to install a safe-area plugin.** The `--safe-area-inset-*` custom
   properties our utilities read are injected by the **SystemBars** plugin, which is **bundled
   in `@capacitor/core` since 8.0.0** and defaults to `insetsHandling: 'css'`. It works out of
   the box.
   > An earlier draft credited `@capacitor-community/safe-area` for this. That community plugin
   > is only for **Capacitor ≤ 7**, or for opting *out* of edge-to-edge, or for colouring the
   > nav bar. Right conclusion, wrong mechanism — worth knowing, because it changes what you
   > install (nothing) at wrap time.
3. Keep the `var() → env() → 0px` fallback exactly as written. It is the pattern Capacitor's
   own SystemBars docs specify, and it's what makes Android WebView < 140 work without
   branching.
4. `UIViewControllerBasedStatusBarAppearance` / `UIStatusBarStyle` in `Info.plist` for the iOS
   status bar tint.
5. **Keyboard — this needs TWO settings, not one.**
   - **iOS:** the Keyboard plugin's `resize` mode. `'native'` (resize the whole WebView, so
     `svh` shrinks and a fixed bottom bar reflows above the keyboard) is what our shell needs —
     and it is already **the default**, so there is nothing to configure. `'body'` / `'none'`
     would leave the bar behind the keyboard.
   - **Android:** ⚠️ **`resize` is iOS-only.** Android takes its behaviour from
     `android:windowSoftInputMode` in `AndroidManifest.xml` — it must be **`adjustResize`**, or
     the same shell breaks on every Android phone. A doc that only mentions `resize` covers
     half our devices.
6. **Portrait lock** is native config, not JS: `UISupportedInterfaceOrientations` in
   `Info.plist` (phone **and** iPad keys) and `android:screenOrientation="portrait"` in the
   manifest.

**None of §4 depends on Capacitor being installed.** It's all standard CSS that degrades to
zero in a desktop browser, so it landed early and simply starts working when wrapped.

---

## Sources

- [Capacitor — SystemBars](https://capacitorjs.com/docs/apis/system-bars) — **the authority for the `--safe-area-inset-*` variables**: bundled since 8.0.0, `insetsHandling: 'css'` default, and the WebView < 140 rationale
- [Capacitor — Keyboard](https://capacitorjs.com/docs/apis/keyboard) — `KeyboardResize` values, `native` default, **"Only available on iOS"**
- [Capacitor — official plugin list](https://capacitorjs.com/docs/apis)
- [Capacitor — Geolocation](https://capacitorjs.com/docs/apis/geolocation) (exact Info.plist keys + Android permissions)
- [Capacitor — Haptics](https://capacitorjs.com/docs/apis/haptics) ("resolve without performing any action")
- [Capawesome — The Push Notifications Guide for Capacitor](https://capawesome.io/blog/the-push-notifications-guide-for-capacitor/)
- [capacitor-community/background-geolocation](https://github.com/capacitor-community/background-geolocation)
- [WebKit — Designing Websites for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/) (letterboxing vs `viewport-fit=cover`)
- [CSS-Tricks — "The Notch" and CSS](https://css-tricks.com/the-notch-and-css/)
- [MDN — `env()`](https://developer.mozilla.org/en-US/docs/Web/CSS/env)
- [Why iOS Silent Mode breaks audio in web apps](https://joodi.medium.com/why-i-os-silent-mode-breaks-audio-in-web-apps-aedcbeef7bca)
- [Unlocking Web Audio the smarter way](https://medium.com/hackernoon/unlocking-web-audio-the-smarter-way-8858218c0e09) (iOS AudioContext suspension)
- [Apple HIG — Layout](https://developer.apple.com/design/human-interface-guidelines/foundations/layout/) (44pt targets, 16pt margins, 8pt grid)
- [Material 3 — Grids & spacing](https://m3.material.io/foundations/layout/understanding-layout/spacing)
- [Android Accessibility — Touch target size](https://support.google.com/accessibility/android/answer/7101858?hl=en) (48dp)
- [Capawesome — Capacitor Edge-to-Edge & Safe Areas: The Complete Guide](https://capawesome.io/blog/capacitor-edge-to-edge-and-safe-areas-guide/) (viewport-fit, the var/env fallback, Android 15 enforcement, Capacitor 8.3.2)
- [@capacitor-community/safe-area](https://www.npmjs.com/package/@capacitor-community/safe-area) (WebView < 140 polyfill)
- [MDN — `-webkit-tap-highlight-color`](https://developer.mozilla.org/docs/Web/CSS/-webkit-tap-highlight-color)
- [Capacitor JS — the final touches of a good app](https://medium.com/@sagiyoav/capacitor-js-the-final-touches-of-a-good-app-2088fd535287) (touch-callout / user-select / momentum scrolling)
