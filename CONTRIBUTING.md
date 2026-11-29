# Contributing to Grmlin

Thanks for helping. Issues and pull requests are welcome.

## Before you start

- **A bug:** open an issue with what you did, what you expected and what happened. Include the
  folder (`grmlin/`, `grmlin-ui/`, a mobile app…) and your OS, Bun and Node versions.
- **A feature or a big change:** open an issue first, so we can agree on it before you spend time
  on code. Grmlin keeps one rule above the rest: every change must make a solo developer's life
  easier. A feature that doesn't serve that won't go in, however good it is.
- **A typo or a small fix:** just send the pull request.

## Set up

```bash
git clone https://github.com/grmlinjs/grmlin-kit-live-n-public.git
cd grmlin-kit-live-n-public
bun install
bun run grm:setup
bun run dev
```

Full guide: [docs.grmlin.org/local-setup](https://docs.grmlin.org/local-setup/).

## The rules

Read these before changing code. They're short, and most of them catch bugs that types and tests
don't:

- [`.rules`](.rules): the workspace (Bun only, no Next.js, no Turborepo, docs with every change).
- [`grmlin/AGENTS.md`](grmlin/AGENTS.md): Grmlin.js (security, money, dates, dialogs, file names).
  Explained at [docs.grmlin.org/rules](https://docs.grmlin.org/rules/).

## Your pull request

- [ ] `bun run grm:check` passes (module rules, types, unit tests). CI runs it too.
- [ ] New logic has a test, and you've seen that test fail when the code is broken.
- [ ] If Grmlin.js changes, say in the pull request what its page on docs.grmlin.org should say.
      The maintainers update the docs with the release.
- [ ] Interface text, docs and commit messages are in plain English.
- [ ] No secrets: never commit `.env` files or keys.

By sending a pull request you agree that your work is released under the [MIT licence](LICENSE).
The Grmlin name and logos stay Grmlin's: see [TRADEMARKS.md](TRADEMARKS.md).
