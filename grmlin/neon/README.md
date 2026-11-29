# `neon/` — everything database

Lakebase Postgres on Neon, accessed with [Drizzle ORM](https://orm.drizzle.team) over `node-postgres`.

```
neon/
├─ db.server.ts        # Drizzle client (lazy, pooled DATABASE_URL). Server-only.
├─ drizzle.config.ts   # drizzle-kit config (direct DATABASE_URL_UNPOOLED)
├─ schema/
│  ├─ index.ts         # re-exports every table — add new domains here
│  └─ auth.ts          # Better Auth tables: user, session, account, verification
└─ migrations/         # generated SQL — commit these, never edit applied ones
```

## Daily workflow (branch-first)

A Neon branch is an instant copy-on-write clone of the database. Use one per git branch.

```bash
neon checkout dev                    # pin a branch + pull its DATABASE_URL into .env.local
neon checkout feat-bookings --create # new branch for a feature, data copied from parent

# change a schema file in neon/schema/, then:
bun run grm:db:generate --name=bookings  # write SQL to neon/migrations/
bun run grm:db:migrate                   # apply to the checked-out branch
neon diff                            # schema diff vs the parent branch
```

Production (`main` branch): run `bun run grm:db:migrate` with production env as a release step,
before the new app version starts.

## Adding a table

1. Create `neon/schema/<domain>.ts` with `pgTable(...)` definitions.
2. Export it from `neon/schema/index.ts`.
3. `bun run grm:db:generate --name=<domain>` → review the SQL → `bun run grm:db:migrate`.
4. Query it from server code only: `import { db, schema } from "~neon/db.server"`.

## Rules

- `*.server.ts` files never reach the browser bundle (React Router enforces this).
  Only import `db` from loaders, actions or `server/` modules.
- `schema/auth.ts` belongs to Better Auth. If a Better Auth upgrade or plugin needs
  new columns or tables, follow its docs and add them here, then generate a migration.
- App traffic uses the **pooled** URL; migrations use the **direct** URL.
- `.neon` (which branch you're on) and `.env.local` are per-developer and git-ignored.
