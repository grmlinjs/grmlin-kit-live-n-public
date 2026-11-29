# sys-cli

The Grmlin commands. `bun run grm` lists them; the code is `grmlin/core/cli.ts` and the scripts are in
`grmlin/package.json` (the workspace `package.json` runs the same names from the root). Full table:
`grmlin-docs/docs/local-setup.md`.

| Command | What it does |
| --- | --- |
| `grm:setup` | From a fresh clone to a running app (safe to run again) |
| `grm:doctor` | Check settings, providers, database, migrations and modules |
| `grm:admin <email>` | Give an email Studio access (`ADMIN_EMAILS`) |
| `grm:secret` | Print a new random secret |
| `grm:deploy` / `--prod` | Build locally and upload to Netlify (preview / live) |
| `grm:deploy:env` | Send `.env.production` to Netlify |
| `grm:make <id>` | Scaffold a module in `app/modules/<id>` (`--portal`: plus a guests' page) |
| `grm:modules` | Regenerate the module registries |
| `grm:check` | Module rules, types and unit tests (CI) |
| `grm:scrap <id>` · `grm:restore <id>` | Remove a module safely into `grmlin/scrapyard/` (switched off, checked), or bring it back |
| `grm:tools` | **Workspace only** (`zbox/sys-cli/tools.ts`): every tool in `zbox/sys-*`, and which ones you've pulled |
| `grm:tool pull <name>` | Clone a tool beside `grmlin/` with its own git (again: `git pull`) |
| `grm:tool info <name>` | What it is, where its guide and folder are |
| `grm:db:generate` · `migrate` · `deploy` · `seed` · `check` · `browse` | Database |

## Ideas

- `grm:make <id> --table`: also write `schema.ts` and the server file
- `grm:plans`: create the Polar or Stripe products from `grmlin.config.ts → billing.plans`
- `grm:deploy` for Cloudflare and Docker targets
