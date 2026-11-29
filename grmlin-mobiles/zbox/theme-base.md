# Grmlin mobile: theme base

The rulebook for Grmlin's React Native apps (Expo + NativeWind). Everything a screen needs:
layout, text sizes, spacing, corners, touch sizes, navigation, and the parts every app reuses.

**Where the lessons come from.** Thomino's nine apps in `zbox/react-native/` (ai-talk, store,
banking, base, fit, food, course, chill, travel) are bought reference apps. We study how they are
put together. **We build Grmlin's own design**: Grmlin's colours, fonts and components.

**Who it's for.** The three starters (`grmlin-base-tabs`, `grmlin-base-stack`,
`grmlin-base-draw-n-tabs`), the master starter built from them, and then the nine Grmlin apps.

**Built with it:** `grmlin-native-mobile-standards.md` (Apple and Google's own numbers: touch
targets, safe areas) and `grmlin-ios-andoid-ui.md` (sizes measured from another shipped app). Both
came from another project and get updated to suit this one as we go.

Built section by section. Each section is checked before the next one starts.

---

## 1. Ground rules

### 1.1 Learn from Thomino, never copy him

We bought his apps to learn from, not to resell. Take the **ideas and the numbers**; leave
everything that is his.

| Take (ideas, measurements) | Leave (his work) |
|---|---|
| How a screen is laid out: what goes at the top, where the main button sits | His screen designs as they are: we redraw every screen in Grmlin's style |
| Text sizes, spacing, corner sizes, touch sizes (as numbers) | His code: never copied in, not even a component "for now" |
| Which parts an app needs (a cart, a chat composer, a workout timer) | His images, illustrations, icons and sounds |
| How screens connect (tabs vs stack vs side menu) | His names, app names, wording and branding |

Same rule as the Larafast licence. If you can't tell whether something is an idea or his
work, it's his work: draw your own.

### 1.2 Images: Unsplash, with the credit kept

Every photo in a Grmlin app comes from [Unsplash](https://unsplash.com) (or our own).

- **The Unsplash licence** allows free use in apps, including commercial ones, with no credit
  required. It doesn't allow selling a photo unchanged, or making an app that is just a photo
  collection.
- **We credit anyway**, in one place: `assets/images/CREDITS.md`, one line per photo (file
  name, photographer, Unsplash link). The next developer then knows where every image came from.
- **Download at the size it's shown**, for example 1200px wide for a full-width photo. A
  6000px original makes the app bundle huge.
- **No photos of recognisable people in ads or app store screenshots** without thinking it
  through: the licence covers the photo, not the person's endorsement.

### 1.3 Every starter installs every Expo package

**The rule:** each starter has the whole Expo SDK installed from day one: camera, location,
notifications, image picker, maps, audio, video, secure storage and the rest.

**Why.** Expo's own Go app only runs packages it already contains. Real apps use a
*development build*: your own version of that app, made once with `eas build --profile
development`. A package with native code that isn't in that build doesn't work until you
build again, which takes 10 to 30 minutes each time. With every package installed, one build
lasts the whole project: the developer adds a camera screen on day 30 and it just works.

**How.** Always `bunx expo install <package>`, never `bun add`: it picks the version that
matches the Expo SDK (now SDK 56). The full list lives in one place, section 1.4.

**The catch, before a store release.** Some packages add permissions to the app as soon as
they're installed (Android's location, contacts, microphone). Google Play asks you to justify
sensitive ones, and Apple's review asks why the app wants a camera it never uses. So:

1. **While building:** everything installed. Nothing is asked of the user until a screen
   actually requests it.
2. **Before the first store build:** run the release check (`bun run release:check`, written
   with the starters). It lists the packages no screen imports, so you can remove them, or
   block their permissions in `app.json` (`android.blockedPermissions`).
3. **Every permission text is plain and real.** "Grmlin uses the camera to scan receipts",
   never Expo's default wording.

### 1.4 The Expo package list

The list, the release check and each package's permissions are written in the starters
section, checked against Expo's SDK 56 docs.

### 1.5 What we already found in the starters (to fix in the starters section)

| Found | Why it goes |
|---|---|
| `package-lock.json` (npm) | Bun is the package manager everywhere: `bun.lock` |
| `vexo-analytics` | Someone else's analytics. Foreign tooling is stripped from anything pulled in |
| `@supabase/supabase-js` | Grmlin's sign-in and data go through the Grmlin app's API (Better Auth), not Supabase |
| `nativewind: "latest"` | A version that changes under you. Pin it, as every other package is |

### 1.6 One kit, one theme, one way to build (decided 2026-11-28)

| What | Decision |
|---|---|
| **The kit** | `grmlin-ui-rn` (React Native Reusables, MIT): every component every app uses. Changed to meet this doc; the kit first, then copied into the starters |
| **The look** | Grmlin's: the green, Grmlin's fonts, the sizes in this doc |
| **NativeWind UI** | Its free docs ([nativewindui.com](https://nativewindui.com/introduction)) guide how a native app should feel. **No Pro components**: they can't ship in an open-source starter. Nothing copied |
| **Thomino's apps** | Guide layouts, settings screens, page structure and how screens connect. Parts and likenesses are fine; replicas, his code, images and names are not |
| **The theme** | One file of Grmlin colours (iOS, Android and web; light and dark) plus the text, spacing and corner sizes below. Every starter and app takes it from there |

### 1.7 The workspace rules still apply

Bun only, no turbo, no Next.js, secrets never committed (`.env*` stays out of git), plain words
on every screen.

---

## 2. Text sizes

### 2.1 What Thomino does (measured)

Counted across all nine apps (`text-*` classes in `app/` and `components/`):

| Size | Class | How often | Used for |
|---|---|---|---|
| 12 | `text-xs` | 2nd most used in every app | Times, descriptions under a link, form errors, labels |
| 14 | `text-sm` | **The most used** in 7 of 9 apps | Most secondary text, list details |
| 16 | `text-base` | 3rd | Body text, input text |
| 18 | `text-lg` | | Header bar titles, card titles |
| 20 | `text-xl` | | Section titles |
| 24 to 48 | `text-2xl` to `text-5xl` | rare | Big numbers (balance, calories), screen titles |

Font: Outfit (400 and 700). Weights: mostly `font-bold` and `font-semibold`.

**Why his apps feel small:**

1. **His `ThemedText` sets no size**, so any text without a class is React Native's default: **14**.
   Body text that "has no style" is already under the platform size.
2. **Small and faint at once.** `text-xs opacity-50` is common: 12pt at half strength. Each one
   alone is fine; together they fail contrast in daylight.
3. **Errors at 12** (`text-xs text-red-500`). The one message a person must read is the smallest.

**What he gets right, and we keep:** a clear jump between levels (18 for a header title, 28 to 48
for the one big number on a screen), and few sizes per screen (usually three).

### 2.2 What the platforms say

| | iOS (Dynamic Type, default size) | Android (Material 3) |
|---|---|---|
| Body | **17** | **16** (body large) |
| Secondary | 15 (subheadline) | 14 (body medium) |
| Small print | 13 (footnote), 12 (caption) | 12 (body small) |
| Smallest | 11 (caption 2) | 11 (label small) |
| Screen title | 34 (large title), 17 bold in a bar | 22 to 28 (title large, headline) |

Both let the person make all text bigger in their phone's settings, and React Native follows
that by default.

### 2.3 Grmlin's scale

One scale, named by job, not size. Each is a NativeWind class from `tailwind.config.js` with
its line height built in, so screens never set `fontSize` by hand.

| Class | Size / line | Weight, font | For | Replaces his |
|---|---|---|---|---|
| `text-display` | 34 / 40 | 600, Funnel Display | The one big thing on a screen: balance, a timer, a home greeting | `text-3xl` to `text-5xl` |
| `text-title` | 28 / 34 | 600, Funnel Display | A screen's own title, when it isn't in the header bar | `text-2xl`, `text-3xl` |
| `text-heading` | 22 / 28 | 600, Funnel Display | Section titles on a screen | `text-xl` |
| `text-subheading` | 18 / 24 | 600, Funnel Sans | Header bar title, card titles, list row titles | `text-lg` |
| `text-body` | **17 iOS / 16 Android**, line 24 | 400, Funnel Sans | Anything people read: paragraphs, messages, input text | `text-base` |
| `text-callout` | 15 / 20 | 400, Funnel Sans | Secondary text: a row's detail line, help under a field, **form errors** | `text-sm` |
| `text-caption` | 13 / 18 | 500, Funnel Sans | Times, counts, small labels | `text-xs` |
| `text-micro` | 12 / 16 | 600, Funnel Sans | Single words only: badges, tab bar labels | `text-xs` in badges |

`text-body` is the one size that differs by platform (NativeWind's `platformSelect()` in the
config), because 17 is iOS's own body size and 16 is Android's.

**The rules:**

1. **The base `Text` component is `text-body`.** Text without a class is 17/16, never 14.
2. **12 is the floor, and only for one or two words.** Anything that reads as a sentence is
   `text-callout` (15) or bigger.
3. **Errors are `text-callout`** in the `destructive` colour, never smaller than the field's help text.
4. **Inputs are `text-body`** (16 or more), so nothing zooms or squints.
5. **Fade with colour, not opacity.** Quiet text uses the `muted-foreground` token, which is
   chosen to pass contrast (4.5:1). Never `opacity-50` on text.
6. **Three sizes per screen** is the aim, as he does: one title, body, one small.
7. **Numbers that change** (money, timers, counts) use tabular figures
   (`fontVariant: ["tabular-nums"]`), so the digits don't jump as they tick.
8. **Let the phone's text size win.** Keep font scaling on. Fixed chrome only (tab labels,
   badges, the header title) gets a cap: `maxFontSizeMultiplier={1.3}`. Screens must still
   work with the setting at its largest: rows grow taller and text wraps, never cuts off.

### 2.4 Weights and fonts

Grmlin's web fonts, so the apps look like grmlin.org:

- **Funnel Display:** display, title and heading. Tight letter spacing at 28 and up (about −0.5).
- **Funnel Sans:** everything else.
- **JetBrains Mono:** codes and ids only (an order number, an API key). Not for money: use Funnel
  Sans with tabular figures.

Weights: 400 for reading, 500 for small labels and buttons, 600 for titles. **700 is not used**:
Thomino leans on bold everywhere, and when everything is bold nothing stands out.

Loaded with `expo-font` (package and exact names checked when the starters are set up).

---

## 3. Spacing and layout

### 3.1 What Thomino does (measured)

Counted in base, banking, store and travel (the others match):

| Space | Class | Used for |
|---|---|---|
| **24** | `px-global` (his own token) | **Screen side margins**: every scroller, every header |
| 16 | `p-4`, `px-4`, `py-4`, `mb-4` (his most used) | Inside cards, list rows top and bottom, between items |
| 32 | `mb-8` | Between sections |
| 8 | `mb-2`, `gap-2` | Title to its text, chips in a row |
| 4 | `mt-1` | A row's title to its detail line |
| 96 | an empty `h-24` view at the end of every scroller | So the last item clears the tab bar |

**What he gets right:** one margin token used everywhere (`px-global`), so every screen lines up
with its header. And a clear rhythm: 4 inside a line, 8 inside a group, 16 between items, 32
between sections. That's most of why his screens look calm.

**What we change:**

- **24 is wider than the platforms' 16.** It's what makes his apps look airy, and it suits the
  phones most people have (390 to 430 wide). On a small phone (under 360 wide) it eats too much
  of the screen, so ours drops to 16 there.
- **Spacing by margin on every child** (`mb-4` on each item). React Native has `gap` now, so the
  parent sets the space once and nobody forgets the last item's margin.
- **The fixed `h-24` spacer** guesses the tab bar's height. Ours uses the real height (tab bar
  plus the phone's safe area), so it's right on every phone, with or without tabs.

### 3.2 Grmlin's spacing

The 4-point grid, with names for the ones screens use:

| Token | Value | For |
|---|---|---|
| `px-screen` | **24** (16 under 360 wide) | Side margins of every screen, header and bottom bar. The only side margin a screen uses |
| `gap-section` | 32 | Between sections of a screen |
| `gap-item` | 16 | Between cards or rows in a section; padding inside a card |
| `gap-group` | 8 | Inside a group: a title and its text, chips, buttons side by side |
| `gap-line` | 4 | A row's title and its detail line |

Anything else comes from the plain 4-point scale (4, 8, 12, 16, 24, 32, 48), never odd values
like 13 or 18.

**The rules:**

1. **Every screen's content starts and ends at `px-screen`.** Things that run edge to edge (a
   photo, a horizontal carousel) do so on purpose, and their first card still lines up with
   the margin.
2. **The parent sets the space** with `gap-*`, not margins on the children.
3. **Bigger space means a new topic.** 32 between sections, 16 between items, 8 inside one.
   If two things are related, they're closer together than to anything else.
4. **The end of a scroll clears what's on top of it:** the tab bar, a bottom button, the
   phone's home bar. Measured, not guessed (`useSafeAreaInsets()` plus the tab bar height).

### 3.3 How a screen is put together

Top to bottom, the same on every screen. Thomino's screens follow it too, and it's why
switching between his apps feels familiar.

```
┌──────────────────────────────┐
│ safe area (status bar)       │  the phone's: never draw text here
├──────────────────────────────┤
│ header bar                   │  back · title (subheading) · up to 2 actions
├──────────────────────────────┤
│ big title (optional)         │  title or display, when the screen has one big thing
│                              │
│ section                      │  heading + content          ↕ gap-section (32)
│   item                       │                             ↕ gap-item (16)
│   item                       │
│ section                      │
│ …scrolls…                    │
├──────────────────────────────┤
│ bottom bar (optional)        │  one main button, full width, inside px-screen
│ tab bar (tab apps)           │
│ safe area (home bar)         │
└──────────────────────────────┘
```

- **One main action per screen**, at the bottom where the thumb is (Pay, Book, Send, Start
  workout). It stays put while the content scrolls.
- **Header actions are icons**, at most two (search, more). Anything else goes in a menu.
- **The big title is optional.** Lists and settings use the header title only. Home screens
  and detail screens (a product, a trip) open with a big title or photo.
- **Each screen is built from three wrappers** the starters provide: `Screen` (safe areas,
  background, `px-screen`), `Section` (heading plus `gap-item` content) and `BottomBar`
  (the fixed main button). A screen never sets its own margins or safe areas.

---

## 4. Corners, touch sizes and the main controls

### 4.1 What the three sources do

| | Thomino | NativeWind UI (free docs) | Reusables as shipped |
|---|---|---|---|
| Buttons | Pills, 44 tall (`py-3`), 60 large | Pills (`rounded-full`) | Small corners, **40 tall** |
| Inputs | **56 tall** (`h-14`), corners 12 | | 40 tall |
| Cards | Corners 16 (`rounded-2xl`) | | Corners about 10 |
| Chips, avatars | Round | Round | Round |
| List rows | 16 above and below (`py-4`): 56 and up | | |
| Icons | 20 and 24 most | 16 to 20 in buttons | 16 |

Reusables ships web sizes. **40 is under Apple's 44 minimum**, so the kit's controls grow (4.3).

### 4.2 Corners: phone-soft, pill buttons

| Part | Corner | Why |
|---|---|---|
| Buttons (all sizes) | **Pill** (`rounded-full`) | The phone standard: iOS and Android's own apps, and what thumbs expect |
| Inputs, selects, search fields | 12 | Soft, but clearly a box to type into, not a button |
| Cards, list groups | 12 | |
| Bottom sheets | 20, top corners only | They come up from the bottom of a rounded phone |
| Dialogs | 20 | |
| Chips, badges, avatars, toggles | Round | |
| Photos inside a card | The card's corner (12) | Corners inside each other match |
| Full-width photos (top of a detail screen) | None | They run to the screen edges |

Tokens: `rounded-field` (12), `rounded-card` (12), `rounded-sheet` (20), and `rounded-full`. Nothing else.

### 4.3 Touch sizes

The rule from `grmlin-native-mobile-standards.md`: **44 on iOS, 48 on Android**. We use 48 for
anything tapped, and 44 is the smallest anything can *look*.

| Control | Looks | Touch area | Text |
|---|---|---|---|
| Main button (`lg`, the bottom bar) | **52** tall, full width | 52 | `text-body`, 500 |
| Button (`md`, default) | **44** | 48 (`hitSlop` 2) | `text-body`, 500 |
| Small button (`sm`, inside a card or row) | 36 | 48 (`hitSlop` 6) | `text-callout`, 500 |
| Icon button | 44 round, icon 22 | 48 | |
| Input, select | **52** tall | 52 | `text-body` |
| Switch, checkbox, radio | the platform's own | 48 (the whole row is tappable) | |
| Tab bar item | | 48 and up | `text-micro` label |

**Rules:**

1. **Nothing tappable under 48**, counting `hitSlop`. Small things can look small; they can't be small.
2. **8 between tappable things**, so a thumb never hits two.
3. **The whole row is the button.** A settings row with a switch toggles when you tap anywhere
   on it, not just the switch.
4. **Tapping shows it happened:** a pressed state on everything (slightly darker, or the
   platform ripple on Android), and a light haptic (`expo-haptics`) on the main actions only.

### 4.4 The main controls

**Buttons.** Four kinds, one main button per screen:

| Kind | Look | For |
|---|---|---|
| `default` | Green fill, dark text | The one main action |
| `secondary` | Light grey fill | Other actions |
| `outline` | Hairline edge | Next to a main button ("Cancel") |
| `ghost` | Text only | Low-key actions, in headers |
| `destructive` | Red fill | Delete, cancel a plan; always after a confirm |

Text on the green is Grmlin's dark ink, not white (as on grmlin.org), because it reads better.

**Inputs.** 52 tall, `rounded-field`, the label **above** the field (`text-callout`, 500), help or
the error **below** it (`text-callout`). Thomino animates the label into the field: it looks
nice, but the label shrinks to 12 and leaves an empty-looking box. Ours stays put.

**List rows.** The parts the settings, profile and list screens are built from:

| Row | Height | Content |
|---|---|---|
| One line | 56 | icon (24) · title (`text-body`) · value or chevron |
| Two lines | 72 | icon or avatar (40) · title + detail (`text-callout`) · value or chevron |
| Grouped | | Rows in one `rounded-card` box, a hairline between them (inset to the text, like iOS) |

**Cards.** `rounded-card`, padding 16 (`gap-item`), the card colour on the page colour, and a
hairline edge in light mode. **No heavy shadows**: Grmlin is flat, as on the web. Depth comes
from colour, not shadow.

**Icons.** 24 on their own, 20 in buttons and rows, 16 next to small text. One icon set across
every app (chosen with the starters: the kit's own, Lucide).

---

## 5. Navigation

### 5.1 What Thomino does (measured)

All nine apps use Expo Router (screens are files in `app/`). Three shapes:

| Shape | Apps | Why it fits |
|---|---|---|
| **Tabs** | course, food, travel | A few equal places to go (home, search, saved, account) |
| **Side menu + tabs** | banking, base, fit, store, chill | Tabs for the daily places, the side menu for everything else (settings, help, other accounts) |
| **Side menu + one screen** | ai-talk | One main thing (the chat); the side menu lists past conversations |

- **Tabs: 3 to 5**, always with labels. Store: home, shop, search, bag, profile. Banking: home,
  cards, recipients, payments. Fit: home, workouts, meals, progress.
- **His own tab bar and header**, drawn by hand (`TabTrigger`, his `Header`), with the system
  header turned off.
- **Side menu:** slides the screen over (`drawerType: "slide"`), 85% of the width.
- **Everything else is a stack screen** in `app/screens/`: settings, notifications, edit
  profile, languages, help, subscription, login, sign-up, onboarding, permission screens.
- **Pop-ups:** action sheets everywhere (552 uses), a few modals, and three full-screen modals
  for flows.

**What he gets right:** the shape fits the app, with no tabs when there's one main thing. And
the set of everyday screens (settings, notifications, profile, permissions, onboarding) is
the same in every app. That set is where our master starter's pages come from (section 7).

**What we change:** his hand-drawn header loses what the system header gives for free:
- iOS's swipe-back gesture feeling right
- large titles that shrink as you scroll
- correct heights on every phone
- the Android back button
- screen readers announcing the title

**Ours uses the native header**, and a custom one only where it earns it (5.3).

### 5.2 The three starters

| Starter | Shape | For apps like | Thomino's apps that teach it |
|---|---|---|---|
| `grmlin-base-tabs` | Tabs | Most apps: a few equal places | course, food, travel |
| `grmlin-base-draw-n-tabs` | Side menu + tabs | Apps with many areas: banking, shops, fitness | banking, base, fit, store, chill |
| `grmlin-base-stack` | One screen + stack (side menu optional) | One main job: a chat, a timer, a scanner | ai-talk |

All three share everything outside the shape: the same theme, the same kit, the same sign-in
screens, settings and onboarding (section 7). A developer can switch shapes later by moving
a few files in `app/`.

### 5.3 The header bar

- **Native stack header** (Expo Router's `Stack`) on every screen. Title in `text-subheading`,
  back on the left, **at most two icon actions** on the right.
- **Large title on iOS** for the top screen of each tab (Home, Search, Profile): it shrinks
  into the bar as you scroll (`headerLargeTitle`). Pushed screens use the small title.
- **Back says where it goes** on iOS (the previous title, or just the arrow when long). Never
  "Back" written by hand.
- **The one custom header:** a detail screen that opens with a full-width photo (a product, a
  trip, a recipe). The header is see-through over the photo, with round icon buttons (44, on a
  soft background so they show on any photo). It turns solid as you scroll. Thomino does this
  well in store and travel.

### 5.4 Tabs

- **3 to 5 tabs.** Two is a toggle (use a segmented control); six is too many (move the rest to
  the side menu or the profile tab).
- **Always an icon and a label.** Label in `text-micro`, icon 24.
- **Selected: green icon and label. Others: `muted-foreground`.** Colour, not opacity (Thomino
  fades them to 40%).
- **The first tab is Home**, the last is the person (Profile or Account).
- **Badges** only for things waiting for the person: a number (`text-micro`, max "99+"), or a
  dot when there's no count.
- **Tapping the current tab again** scrolls its screen to the top, then goes back to that tab's
  first screen. Both platforms do this, and people expect it.
- **The tab bar stays** on screens pushed inside a tab. It hides only for flows that take over
  (checkout, a workout in progress, the camera).
- The kit's tab bar is the one in Expo Router (`Tabs`), styled by the theme. Native tabs
  (the system's own tab bar) are checked when the starters are built, once we know they work
  on SDK 56 with our theme.

### 5.5 The side menu

- **Opens from the menu icon** at the top left of a tab's first screen, or by swiping from the
  left edge. On pushed screens, the left edge swipe goes back instead.
- **Width: 85%, at most 360.** The screen behind dims, and tapping it closes the menu.
- **Top to bottom:** the person (avatar, name, email; tap → profile) · the places · then, at the
  bottom: Settings, Help, Sign out.
- **No tab is repeated in the menu.** The menu is for what didn't fit in the tabs.

### 5.6 Opening a screen: four ways, each for one job

| Way | Looks like | For | Closes with |
|---|---|---|---|
| **Push** | Slides in from the right | Going deeper: a list item's detail, a settings page | Back (button, swipe, Android back) |
| **Sheet** (iOS `formSheet`, Android bottom sheet) | Slides up, the screen behind shows at the top | A short task: new item, edit, filter, share | Swipe down, Cancel, or Done after saving |
| **Full-screen modal** | Covers everything | A flow that takes over: onboarding, checkout, camera, a workout in progress | Its own Close (X) or the flow's last step |
| **Action sheet** | A list of choices from the bottom | 2 to 6 choices: "Take photo / Choose from library", "Delete / Cancel" | A choice, Cancel, or tapping outside |

Plus **alerts** (the system's own dialog) only to confirm something that can't be undone. Two
buttons, the action named ("Delete trip", not "OK").

**Rules:**

1. **Android's back button always closes the top thing:** a sheet, a menu, a modal, then the
   screen. Never "nothing happens".
2. **Never turn off iOS swipe-back.** The one exception is unsaved changes: then ask first
   ("Discard changes?").
3. **A sheet has one job.** If it needs a second screen, it's a full-screen flow.
4. **Sheets are right on phones.** The web app's rule (one full-screen dialog, no sheets) is
   for browsers. On a phone, sheets are the native way, so the mobile kit uses them.

### 5.7 Signed in, signed out

- **Two worlds, and the person is only ever in one.** Signed out: welcome, sign in, sign up,
  forgot password. Signed in: the tabs. Expo Router's protected screens (`Stack.Protected`)
  switch between them, so a signed-out person can't open an inside screen even from a link.
- **Onboarding and permission screens** come after the first sign-in, as one full-screen flow.
- **Every screen has a link** (Expo Router gives each file a URL), so a notification or an
  email opens exactly the right screen.

---

## 6. Colour and the theme

### 6.1 Where the colours come from

- **Grmlin's web app** (`grmlin/app/app.css`): neutral greys, one green (`#00c950`), the status
  colours. The apps use the same, so a customer moving from the web app to the phone sees the
  same product.
- **NativeWind UI's theme format** (`themes-from-nativewind-ui.md` in the workspace root): one
  set of colours per platform (iOS, Android, web), light and dark, plus a grey scale. We keep
  the structure, with Grmlin's colours in it.
- **Thomino:** about five colours per app (`primary`, `background`, `text`, `highlight`,
  `invert`) and a soft page colour with white cards. We keep that restraint: **one accent
  colour per app**, never a rainbow.

**One set for all three platforms.** NativeWind UI gives iOS and Android different colours so
each looks like its system. Ours stays the same everywhere, because people should recognise
Grmlin, not "an iOS app". The system's own pop-ups (alerts, action sheets, date pickers) keep
their platform look, with Grmlin's green as the tint.

### 6.2 The colours, contrast checked

Measured as WCAG contrast. 4.5 is the minimum for text, 3 for icons and large text.

| Token | Light | Dark | For | Contrast |
|---|---|---|---|---|
| `background` | `#fafafa` | `#18181b` | The page | |
| `foreground` | `#18181b` | `#f4f4f5` | Text | 17.0 / 16.1 |
| `card` | `#ffffff` | `#1f1f21` | Cards, grouped rows, sheets | |
| `popover` | `#ffffff` | `#27272a` | Menus, toasts | |
| `muted` | `#f4f4f5` | `#27272a` | Quiet fills: fields, chips, pressed rows | |
| `muted-foreground` | `#71717a` | `#a1a1aa` | Quiet text: details, times, placeholders | 4.6 / 6.9 |
| `primary` | `#00c950` | `#00c950` | **The green**: main button, selected tab, switch on | |
| `primary-foreground` | `#18181b` | `#18181b` | Text and icons **on** the green | **8.0** |
| `brand-text` | `#00792f` | `#00c950` | Green **as text**: links, selected tab label, "Paid" | 5.3 / 8.0 |
| `destructive` | `#e11d48` | `#ff637e` | Delete, errors | 4.5 / 6.2 |
| `success` | `#007a55` | `#00d492` | Done, paid, online | 5.1 / 9.1 |
| `warning` (text) | `#bb4d00` | `#fbbf24` | Needs attention | 4.8 / high |
| `info` | `#0069a8` | `#00bcff` | In progress | 5.6 / 8.1 |
| `border` | `#e4e4e7` | `#343436` | Hairlines between rows, card edges | |
| `input` | `#e4e4e7` | `#3d3d3f` | Field edges | |
| `ring` | `#00c950` | `#00c950` | Focus (keyboard, switch access) | |

**Three things this table fixes:**

1. **Text on the green is dark ink, never white.** White on `#00c950` is **2.2**, far under 4.5,
   and unreadable in sunlight. Ink is 8.0. (The web app uses white today; that's a separate fix
   for `grmlin/app/app.css`, rule 39.)
2. **The green itself is too light to be text** on a light page (2.1). Green words use
   `brand-text` (`#00792f`, 5.3). In dark mode the bright green reads fine (8.0), so both tokens
   are the same there.
3. **The green doesn't get darker in dark mode** (the web app's does, to keep white text
   readable). With ink text it can stay bright, so it looks the same in both modes.

**Fields don't rely on their edge alone.** A light border on white is only about 1.2, so a field
is also filled with `muted`. Its shape shows even when the edge doesn't.

### 6.3 Light and dark

- **Follows the phone's setting by default.** Settings → Appearance lets the person pick Light,
  Dark or System (Thomino has this in every app).
- **Dark is not black.** The page is `#18181b`, cards a step lighter (`#1f1f21`). Pure black
  makes the cards look like holes and smears when scrolling on OLED screens.
- **Photos stay as they are** in dark mode. Only illustrations and icons follow the theme.
- **The status bar follows the theme** (dark icons on light, light on dark), and so does the
  Android navigation bar.

### 6.4 How the theme is built (one method)

The kit's own way (React Native Reusables), so there's one place to change a colour:

| File | Holds | Used by |
|---|---|---|
| `global.css` | The colour tokens as CSS variables, light in `:root`, dark in `.dark:root` | Every NativeWind class (`bg-card`, `text-muted-foreground`) |
| `tailwind.config.js` | The token names, plus the text, spacing and corner tokens (sections 2 to 4) | NativeWind |
| `lib/theme.ts` | The same colours as plain values | What CSS can't reach: React Navigation's theme (headers, tab bar), icons' `color` prop, the status bar, charts |

**Rules:**

1. **Colours only through tokens.** `bg-primary`, `text-muted-foreground`. Never a hex code in a
   screen, never Tailwind's palette (`green-500`), same as the web app's rule 35.
2. **`global.css` and `lib/theme.ts` hold the same values.** A unit test reads both and fails if
   they differ, so they can't drift apart.
3. **A new colour is added to the theme, with the owner**, never invented in a screen. Each app
   (fit, food, travel…) keeps the green as its accent. An app that needs its own accent changes
   `primary` in its theme, and the contrast table above is checked again for it.

---

## 7. The master starter's pages

Every Grmlin app ships these pages, working, before any app-specific screen is built. The list
is what all nine of Thomino's apps share (his `app/screens/` folder is almost the same in each).

**For now the apps are UI only** (decided 2026-11-28): every screen works and looks finished,
with sample data kept on the phone. Nothing talks to a server yet, so there's no sign-in
behind the sign-in screens and no payments or push notifications (7.3).

### 7.1 The page set

| Area | Page | What it does |
|---|---|---|
| **Signed out** | Welcome | Name, one line on what the app does, "Create account", "Sign in" |
| | Sign in | Email and password; Google, GitHub and Apple buttons |
| | Sign up | Name, email, password |
| | Forgot password | Email → "If it has an account, a link is on its way" (the same answer for every email, as the web app's rule 15) |
| | Check your email | After sign-up: open your inbox, resend |
| **First run** | Onboarding | Up to 3 short screens, skippable, shown once |
| | Location (only apps that need it) | Why first, then the system prompt (`expo-location`) |
| **Tabs** | Home | The app's own |
| | Profile (last tab) | Avatar, name, email · Edit profile · Spaces · Settings · Help |
| **Profile and settings** | Edit profile | Photo (camera or library), name |
| | Spaces | Switch space, see your role |
| | Settings | Appearance (Light, Dark, System) · Language · Security · Privacy · About |
| | Security | Change password, two-factor, signed-in devices |
| | Privacy | Download my data · **Delete my account** |
| | About | Version, terms, privacy policy, credits (kit licences, photo credits) |
| **Everyday** | Help | Questions and answers · Contact us |
| **Always there** | Not found | "This page doesn't exist" + Go home |
| | Offline | A bar: "You're offline. Changes save when you're back." |

Sample data (a person, two spaces, a few help questions) lives in one folder, `lib/sample/`, so
a developer replaces it in one place when they connect their own server.

**What we take from Thomino:** the set itself, the order of the settings, the "why first, then
the prompt" permission screen, and the profile tab as the hub for everything personal.

**What we leave:** his demo screens (component gallery, "use native paywall", "try demo
mode"), his help links (to his README, Supabase and RevenueCat), the animated input labels, and
his subscription and notification screens (not in our apps for now).

### 7.2 Rules for these pages

1. **The same wording as the web app.** Sign-in errors, closed sign-ups and password resets
   read exactly like the web, so when a server is connected nothing reveals which emails have
   accounts.
2. **Permissions: why first, the prompt second, never at launch.** The system asks only once.
   If the person says no, the screen explains how to turn it on in Settings, with a button that
   opens them (`Linking.openSettings()`).
3. **Delete my account is in the app** (Apple requires it once accounts are real, guideline
   5.1.1(v)). The screen is there from the start.
4. **Sign in with Apple appears whenever Google or GitHub does** on iOS (Apple's guideline 4.8).
5. **Every list screen has all three states:** loading (the kit's skeleton), empty (a line saying
   what goes here and the button that adds one), and an error (what happened, and Try again).
   Empty never looks like loading (the web app's rule 29).
6. **Every page answers in plain words.** "Saved", "Couldn't save: check your connection". The
   same tone as the web app.

### 7.3 Decided (2026-11-28)

| Question | Decision |
|---|---|
| **How we test** | Expo on the owner's phone, on the same Wi-Fi (`bunx expo start`, scan the code). The doc's development-build rule (1.3) still applies for when a developer adds a package Expo's own app doesn't include |
| **Buying in the app** | **None.** Payments are the developer's own choice and job. No Plan page, no paywall |
| **Push notifications** | **Not for now.** No notification screens or permission |
| **Connecting to a server** | Later. When it comes: Better Auth's Expo plugin on the Grmlin server, the session kept in `expo-secure-store` |
