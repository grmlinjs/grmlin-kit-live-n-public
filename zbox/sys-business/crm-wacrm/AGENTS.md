# WaCRM: run it and put it on a server

The code is in `wacrm/` (`bun run grm:tool pull wacrm`). Read `wacrm/README.md` and `wacrm/AGENTS.md`
first: they are the project's own instructions and win over this page.

## Set up

1. Create a Supabase project. Run the SQL in `wacrm/supabase/migrations` (SQL editor, or
   `supabase db push`).
2. Copy its env example to `.env.local` and fill in the Supabase URL, anon key, service-role key,
   and an `ENCRYPTION_KEY` (`bun run grm:secret`).
3. Local: `npm install && npm run dev -- --port 3002` (3002 keeps clear of Grmlin's 5173).

## Put it on a server

It ships a `Dockerfile` and `docker-compose.yml`. The `NEXT_PUBLIC_*` values are baked in when it
builds, so build on the server (or in your own CI) with your values:

- **With Coolify:** New resource → from your git repo (your fork) → Docker Compose. Set the env, add
  a domain.
- **Plain server:** clone your fork there, `docker compose up -d --build`.

## Your changes

Fork it on GitHub and point `wacrm/`'s `origin` at your fork (`git remote set-url origin …`). Keep
the original as `upstream` to pull fixes: `git remote add upstream https://github.com/ArnasDon/wacrm`.
