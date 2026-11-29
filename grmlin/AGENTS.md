# Grmlin: rules for working on this app

Read this first. It's for you and for any AI working in this project (Claude Code reads it through
`CLAUDE.md`; Cursor, Codex and others read `AGENTS.md` directly).

## Find things

- **The docs:** https://docs.grmlin.org. `docs/README.md` is the directory. Every page is also plain
  markdown at its address plus `.md`, and https://docs.grmlin.org/llms.txt lists them all. Read the
  page for the task before changing code.
- **Every command:** `bun run grm`. **What's missing or wrong:** `bun run grm:doctor`.
- **The switchboard:** `grmlin.config.ts` (modules, roles, billing, content, integrations).

## Doing things

| To | Run | Read |
| --- | --- | --- |
| Set up from a fresh clone | `bun install`, then `bun run grm:setup` | docs.grmlin.org/local-setup |
| Start the app | `bun run dev` (http://localhost:5173) | |
| Add a feature | `bun run grm:make <id>` (`--portal` for a guests' page) | docs.grmlin.org/modules |
| Remove a feature | `bun run grm:scrap <id>` (see below) | |
| Change the database | edit the schema, `bun run grm:db:generate`, `bun run grm:db:migrate` | docs.grmlin.org/database |
| Check before committing | `bun run grm:check` (module rules, types, unit tests) | docs.grmlin.org/testing-and-quality |
| Set up payments | pick `billing.provider` (polar, paddle or stripe), then `bun run grm:billing sync` | docs.grmlin.org/billing |
| Deploy | `bun run grm:deploy` (preview), `--prod` (live) | docs.grmlin.org/deployment |

## Removing a feature

Gentlest first. **Never delete a module's files directly.**

1. **Switch it off:** `modules.<id>: false` in `grmlin.config.ts`. The code stays.
2. **Scrap it:** `bun run grm:scrap <id>`. This moves it to `scrapyard/<id>/`, switches it off and
   checks the types. If other code still uses it, nothing changes and you're told what to fix first.
   `bun run grm:restore <id>` brings it back.
3. **Delete it:** the developer deletes `scrapyard/<id>/` by hand when they're sure.

## Rules

Short and strict. Each one exists because breaking it costs time later, and most of them fail
**silently**: types, lint and tests stay green while the app is wrong. The full explanations are on
docs.grmlin.org/rules.

### Keep it simple

1. **No "for now" code.** Ship complete, correct code, never a stopgap "until we have customers".
2. **No over-engineering either.** The simplest design that is correct at the scale you're aiming
   for. No speculative tables or abstractions; add an extension when the need is real.
3. **When unsure, ask.** Don't invent complexity to solve a problem that doesn't exist.
4. **Base first.** Plugins and plan tiers are a later pass, not branches sprinkled through early code.

### Stack

5. **Bun, React Router and Vite. Never turbo, never Next.js.**
6. **Path aliases are `~/`, `~grmcore/`, `~ui/`, `~neon/`.** Never add `@/` inside the app.
7. **Secrets never get a public prefix.** Only `PUBLIC_*` values reach the browser, and a secret is
   never one: everything public is in the bundle anyone can read.
8. **`.env.example` is committed with placeholders only.** Never a real key in it.
9. **Reference kits are reference.** Never import from a kit you're borrowing from; take the
   markup, not its machinery (they're usually Next + Radix + react-hook-form).

### Security: spaces are the wall

10. **Never loosen space scoping to make data appear.** An empty result is almost always a missing
    session or permission. Diagnose that first; loosening the check can show one customer's data to
    another, which is the worst bug this app can have.
11. **Every table that holds a space's data has `space_id`,** and every query on it is scoped to
    the caller's space (`spaceHandler`, `db` from `space-db.server.ts`), in the same change that adds it.
12. **An endpoint that takes an id checks the caller may act on it,** and gets a test that fails
    when the check is removed.
13. **Permission checks in the browser are for teaching UI only,** never security. The server
    decides.
14. **"What I may see" is not "my row."** Reading your own record still filters by your user id;
    that filter is not redundant.
15. **Password reset gives the same answer** for a registered and an unregistered email.
16. **A step that creates a user, then fails, deletes that user.** No orphan logins.

### Money

17. **Money is integer cents.** Never floats or `parseFloat`; names end in `_cents` (`Cents` in
    TypeScript, like `monthlyCents`); `formatCents()` in `~ui/lib/money` is the only place money
    is divided by 100.

### Reading data: pull less, pull later

18. **Fetch the smallest read that serves the screen,** and widen only on a user action.
19. **Lists that grow without limit** (logs, activity, members) paginate on the server with
    "Load more", never fetch everything and slice.
20. **Know a render win from a fetch win.** A small page size in a table trims what's drawn, not
    what's fetched.
21. **Select the columns you show,** not everything on wide rows.
22. **Nice-to-have side data is best-effort:** it never blocks or fails the main page.

### UI that teaches

23. **Don't hide, teach.** Only hide an action when it truly can't apply to this person. When it
    can't run yet, show it, and clicking it opens a short dialog saying why and what to do.
    Users learn the app as they go: fewer support emails, less churn.
24. **Plan-gated features are a selling moment.** Show the tab or action muted and open the upgrade
    dialog, never hide it: a hidden feature sells nothing.
25. **A page reached without permission** shows a plain "you need X" notice: never a 404, never an
    empty form.
26. **Disabling is a last resort,** and always comes with a reason the user can read.
27. **One loading component everywhere: `SharedLoading`** (`~ui/shared/shared-loading`; `fullPage` for a
    whole page). Never a bare "Loading…" or a lone spinner on a surface; a bare `Spinner` is for
    inside a control (a button, a picker).
28. **Every save answers, full screen:** a short flash, then a green tick (saved), amber (saved,
    with a problem) or a red cross (not saved, and why). `useSaveFeedback()` for a save function,
    `useFormSaveFeedback(result, intent)` for a `<Form>` (`~ui/shared/shared-save-feedback`).
29. **Empty is not loading.** A quiet list and a list still waiting never look the same.

### Dialogs and layout

30. **One dialog pattern.** Almost everything (forms, pickers, help, confirmations, the mobile
    menu) uses `SharedFullscreenDialog`, or `SharedFullscreenDialogLarge` for wide content. No
    sheets: they don't work well on phones. A bottom `Drawer` only for the mobile-app feel (PWA,
    Capacitor) on phones. Details: `packages/ui/README.md`.
31. **Two columns is the ceiling inside a dialog.** A third column silently squeezes inputs to
    nothing. Stack fields; vertical space is cheap, horizontal isn't.
32. **Let the shared dialog decide its size.** No `max-w-*` or size classes at the call site.
33. **Guard every user-typed value against overflow:** `truncate` for fixed chrome, `break-words`
    for prose, `break-all` for emails, URLs and ids, plus `min-w-0` on the flex or grid parent (the
    half everyone forgets). Icons beside text get `shrink-0`; table cells get a `max-w-*`.

### Components, type and colour

34. **Base UI, not Radix.** `render={…}` instead of `asChild`, links styled as buttons get
    `nativeButton={false}`, selects show their label explicitly, menu labels sit in a group.
    The full list: `packages/ui/README.md`.
35. **Use the project's components and theme tokens; never hand-roll** a look-alike or hardcode a
    palette colour (`destructive`, not `red-500`). Status colours are tokens too: `success`,
    `warning` (a fill) or `warning-text` (words), `destructive`, `info`;
    `tests/unit/theme-colours.test.ts` checks. A new variant or token is added to the primitive,
    together with the owner, never invented on top.
36. **Mark Grmlin's changes to a stock shadcn file** with a "re-add after `shadcn add --overwrite`"
    comment: a reinstall replaces the whole file.
37. **Reading vs scanning.** Text people read (prose, help, empty states) is 16px; text people scan
    (tables, labels, toolbars, badges) is 14px; 12px only for micro-labels.
38. **Inputs stay 16px on phones.** iOS Safari zooms the page into any focused input under 16px.
39. **Contrast:** the primary colour passes WCAG AA 4.5:1 both as text on the background and under
    its button text, in light and dark mode.

### Dates and locale

40. **Never `new Date("2026-07-12")` for a date-only value.** That is UTC midnight, which shows as
    the day before in the Americas. Build a local date from the parts.
41. **Third-party components bring American defaults** (week start, locale, currency). Check every
    new one.

42. **Anything that repeats monthly starts on day 1 to 28.** A recurring booking, payment or
    reminder picked on the 29th, 30th or 31st has no day to land on in a short month. Date pickers
    for a repeating start block 29 to 31, and say why beside the picker ("so it lands on the same
    day every month"), never silently.

### Email and background jobs

43. **Pick the slowest schedule that works.** Every cron tick costs money forever.
44. **Anything sent to a person goes through an outbox table** (unique per message, so a double
    send is impossible), never straight from a cron job.
45. **Email templates live in the repo,** never in a provider's dashboard.
46. **A send failure is not an invite failure.** Create the record, and say "email not sent".

### Tests

47. **Pure logic first.** Pull rules and arithmetic out of components into functions and test
    those.
48. **Component tests only for what can't be extracted.** jsdom has no layout: check layout in a
    browser.
49. **Fake the clock, never sleep.**
50. **A new test isn't trusted until it has failed.** Break what it guards, watch it go red, restore.

### Plain words and commands

51. **Plain words.** Interface text, docs and errors in short, plain English: what happened, and
    what to do next.
52. **Secrets never get committed.** `.env*` (except `.env.example`) and `.dev.vars` stay out of git.
53. **Features are modules.** A feature lives in `app/modules/<id>/` with its own switch in
    `grmlin.config.ts`. Modules don't import each other; `bun run grm:check` enforces it. The
    permanent framework (auth, spaces, billing, Studio) lives in `grmcore/`.
54. **Server code stays on the server.** Anything with secrets or the database is in a `.server.ts`
    file or `grmcore/server/`.
55. **Commands are `bun run grm:<thing>`.** A task the developer will repeat gets a `grm:` command.

### Files and folders

56. **Every file is named `{prefix}-{noun}-{does}`.** The prefix repeats the folders (leaving out
    `components/` and `server/`), the last word is the file's job from a fixed list (`page`,
    `layout`, `section`, `form`, `dialog`, `card`, `table`, `list`, `menu`, `nav`, `button`…):
    `features/auth/components/auth-login-form.tsx`,
    `features/website/components/home/website-home-hero-section.tsx`. One job per file; a folder
    past about 12 files gets sub-domain folders. Left alone: stock shadcn files, module page files
    (the path is the URL) and framework files. `tests/unit/file-names.test.ts` holds the word list
    and fails the check when a name breaks the rule.
57. **Code goes in its layer, and imports only flow down.** `app/routes/` (thin pages) →
    `app/features/<domain>/` and `app/modules/<id>/` → `app/shell/` (the signed-in frame) and
    `app/shared/` (app parts many domains use) → `packages/ui/` (`primitives/` is stock shadcn,
    `shared/` is Grmlin's own) and `app/lib/`. A feature never imports another feature. The map:
    docs.grmlin.org/project-layout.
