# Releases: putting Grmlin out for the world

How a version of Grmlin leaves this workspace and becomes public on GitHub, and the record of
every release. The roadmap (`roadmap.md`) says what gets built; this page says what gets
**shipped**, and when.

## Restart in a new chat

> Read `zbox/plans/releases.md`. Tell me the next release in the tracker, what its checklist
> still needs, and what to do next.

## What goes public: one repo, all of it

**`github.com/grmlinjs/grmlin-kit-live-n-public`**: the whole workspace in one public repo. That means Grmlin.js,
the React Native templates, both UI kits, the docs site, the free library and the toolbox. The
front page is the root `README.md` (header image `grmlin/public/og-image.png`), and beside it sit
`LICENSE`, `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md` and `CODE_OF_CONDUCT.md`.

Day-to-day work stays in the private repo (`github.com/clarkesp/grmlin-js-framwork`, remote
`origin`). The public repo only gets releases. **Never push the workspace itself to the public
repo**: that would publish the whole history, excluded files included.

The old `grmlinjs/grmlin-kit` repo holds a push of the workspace's full history. Keep it private,
or delete it; it's not used any more.

### Who uses the public repo, and how

- **We** push to it only from the release copy (`../grmlin-kit-public`), once per version.
- **Developers** clone it to start a project, or **fork** it to send fixes back. A fork is their
  own copy on GitHub; they change it and open a pull request against ours.
- **A pull request** is never merged straight into the public repo. We make the same change in the
  workspace, and it goes out with the next release (see "Changes from the public").

**Left out of every release** (the owner's own files), listed in
[`release-exclude.txt`](release-exclude.txt):

- `zbox/grmlin-marketing/`: the content strategy, and paid Ubersuggest exports we may not republish
- `zbox/notes/`: working notes and todos
- `note-last-session.md`, `updates.md`: the owner's session notes
- `grmlin-docs/` and `grmlin-free/`: the websites (docs.grmlin.org, grmlin.org's library and
  guides). Like nextjs.org, they aren't in the public repo: their design is the owner's (from
  v0.1.1; v0.1.0 included them)

**Code MIT, brand not (decided 2026-11-29, following Next.js).** `LICENSE` is plain MIT for the
code. `TRADEMARKS.md` says the Grmlin name, logos, mascot and the look of grmlin.org aren't
covered: people may build with them and say "built with Grmlin", and must replace them before
shipping. The kits keep their MIT licence; only the brand is held back.

Anything git ignores (`.env*`, `zbox/sys-secrets/`, `node_modules`, builds, pulled tools) is never
in a release either.

## How we release: a clean copy, not our history

Each release is a **snapshot**: the workspace's committed files at one commit, minus the excluded
paths, copied into the public repo as one commit and tagged with the version.

**Why not push our history?** It holds every working note, the marketing data and early
experiments. A key-pattern scan of all history on 2026-11-29 found no secrets (only placeholders
like `user:password@ep-xxx`), but the notes and data would still be public forever. A snapshot
only ever contains what's there today, after the checks below. The public repo's history is then
just its releases: `v0.1.0`, `v0.2.0`, and so on.

### Version numbers

[Semantic versioning](https://semver.org): `MAJOR.MINOR.PATCH`.

- **0.x (now): a public preview.** "Here it is, play with it." It's free and MIT, but anything
  may change between 0.x versions; the README says so. People expect breaking changes before 1.0,
  so this is the honest label for a first release.
- **0.x.y:** fixes only (0.1.1).
- **0.y.0:** new features, and changes that may break (0.2.0).
- **1.0.0:** when the "Ready for 1.0" list below is all ticked: from then on we don't break
  things without a new major version and an upgrade note.

The version lives in the root `package.json` (`"version"`), at the top of `CHANGELOG.md` and in
the git tag (`v0.1.0`). All three always match. The README's version badge says it too.

## The release, step by step

Claude prepares everything; **the owner pushes**. Nothing reaches GitHub without the owner saying
so (workspace rules 5 and 6).

### 1. Decide what's in it (owner and Claude)

Add a row to the tracker below with the version, status `planned`, and one line on what's in it.

### 2. Check (Claude)

```bash
bun run grm:check        # Grmlin.js: module rules, types, unit tests
bun run test:e2e         # browser tests: once per release, with the owner's OK
bun run docs:build && bun run ui:build && bun run rn:build && bun run free:build
```

Plus, by hand:

- [ ] **No secrets.** `gitleaks dir .` on the snapshot (install: `sudo pacman -S gitleaks`).
- [ ] **`.env.example` files hold placeholders only.**
- [ ] **Nothing owner-only** outside the excluded paths: no personal notes, no real customer data.
- [ ] **Credits:** `LICENSE`, `grmlin-ui/LICENSE` (basecn), `grmlin-ui-rn/LICENSE` (React Native
      Reusables), `grmlin/Grmlin-attributions.md`, the photo credits in the mobile apps.
- [ ] **README** matches the release: the version badge, the app list, the links.
- [ ] **A fresh clone works:** unpack the snapshot into a temporary folder, then run
      `bun install`, `bun run grm:setup` and `bun run dev`, as a stranger would.
- [ ] **The docs match** this version (rule 7).

### 3. Write the release notes (Claude)

- Set `"version"` in the root `package.json`, and the README's version badge.
- Move the top of `CHANGELOG.md` from "unreleased" to the date: what's new, what changed, and
  anything to do when upgrading. Plain words.
- Commit in the workspace.

### 4. Make the snapshot (Claude, local only)

```bash
# One time (done for v0.1.0): the release copy beside the workspace, with the public repo as
# its remote. After that: git clone https://github.com/grmlinjs/grmlin-kit-live-n-public.git ../grmlin-kit-public

# Each release: replace its files with the workspace at HEAD, minus the excluded paths
cd ../grmlin-kit-public
git rm -rq . 2>/dev/null; git clean -fdq
git -C ../cal-rebuild archive HEAD | tar -x
grep -v '^#' ../cal-rebuild/zbox/plans/release-exclude.txt | grep . | xargs rm -rf
git add -A
git commit -m "Grmlin v0.1.0"
git tag v0.1.0
```

`git archive HEAD` takes only committed files, so commit the workspace first; anything ignored
never comes along. Check `git status` and the file list before the owner pushes.

### 5. Publish (owner)

```bash
cd ../grmlin-kit-public
git push origin main --tags
```

Then on GitHub:

1. **Releases → Draft a new release:** pick the tag, title it "Grmlin v0.1.0", paste the CHANGELOG
   section, and tick **Set as a pre-release** while it's 0.x.
2. **The first time only**, set up the repo page, which is the GitHub side of SEO:
   - **About → Description:** "Free, open-source SaaS starter kit on React Router and Bun, React
     Native app templates for Expo, and shadcn/ui-style UI kits. MIT."
   - **About → Website:** `https://grmlin.org`
   - **About → Topics:** `saas`, `saas-starter-kit`, `saas-boilerplate`, `react-router`, `bun`,
     `react-native`, `expo`, `react-native-template`, `shadcn-ui`, `ui-kit`, `tailwindcss`,
     `better-auth`, `drizzle-orm`, `neon`, `stripe`, `starter-kit`, `boilerplate`, `typescript`,
     `open-source`, `mit-license`
   - **Settings → Social preview:** upload `grmlin/public/og-image.png`, the card shown when the
     repo is shared.
   - **Settings → Security → Private vulnerability reporting:** on (`SECURITY.md` points there).
   - **Settings → Features:** Issues on; Discussions on if you want questions kept out of Issues.
3. **Make it public** (Settings → Danger zone → Change visibility), once you've looked through
   the pushed files.

### 6. Afterwards (Claude)

- [ ] Tracker row → `released`, with the date and the workspace commit it came from.
- [ ] Every "Get it on GitHub" link points at `grmlinjs/grmlin-kit-live-n-public`: grmlin.org
      (`grmlin/app/config/site.ts`), the free library (`KIT_REPO` in
      `grmlin-free/app/data/library.ts`), ui.grmlin.org (`githubUrl` in `grmlin-ui/app/config.ts`),
      docs.grmlin.org (`grmlin-docs/src/site.ts`).
- [ ] A short post on grmlin.org (changelog or a guide), if it's worth telling people about.

## Changes from the public

People may open issues and pull requests on `grmlinjs/grmlin-kit-live-n-public`. The public repo is never edited
directly. A fix someone sends is made again in the workspace, credited in the CHANGELOG, and goes
out with the next release. The public repo stays a copy of what we ship.

## The tracker

| Version | Status | Date | From commit | What's in it |
| --- | --- | --- | --- | --- |
| v0.1.0 | released | 2026-11-29 | a4cd8f3 | First public preview: Grmlin.js (roadmap phases 1 to 14), 8 app templates and 3 blank starters, both UI kits, the docs, the free library |
| v0.1.1 | ready | 2026-11-29 | c73de2e | Code MIT, brand not (TRADEMARKS.md); websites out of the repo; trailing-slash canonicals; grm:deploy reads .env.production; repo links. Replaces the public history (one commit) |

Status: `planned` → `checking` → `ready` (snapshot made, waiting for the owner) → `released`.

## Before the first release (v0.1.0)

- [x] Root `README.md`, `LICENSE`, `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`,
      `CODE_OF_CONDUCT.md`; version `0.1.0` in the root `package.json` (2026-11-29).
- [x] Secrets scan of all history: clean (2026-11-29).
- [x] The public repo `grmlinjs/grmlin-kit-live-n-public` exists (empty, made by the owner
      2026-11-29). v0.1.0 is its first commit: no old history (owner's choice, "fresh start").
- [x] The free library's links, the README, CONTRIBUTING and `package.json` point at it, and
      each library item at its folder (2026-11-29).
- [x] The sound files moved to `grmlin-mobiles/haptics/` and each app's `assets/haptics/`, with
      a README (the owner's own, shared under MIT) (2026-11-29).
- [ ] The first real deploy of grmlin.org (roadmap: "First real deploy"), so the README's links
      lead somewhere.
- [ ] Screenshots for the app templates (`grmlin-free/app/shots/`).

## Ready for 1.0 (later)

When all of these are true, the next release is `v1.0.0`:

- [ ] People have used 0.x and the big complaints are fixed.
- [ ] The config (`grmlin.config.ts`), the `grm:*` commands and the module layout haven't needed
      a breaking change for a while.
- [ ] Upgrading from one version to the next is written down (CHANGELOG notes, or
      `bun run grm:upgrade` if it's worth building).
- [ ] grmlin.org's own app runs on Grmlin in production.
