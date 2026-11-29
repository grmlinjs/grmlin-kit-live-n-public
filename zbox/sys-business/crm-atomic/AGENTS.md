# TaRM Pro (Atomic CRM): run it

The code is in `crm/`. Its own `crm/AGENTS.md` and `crm/CLAUDE.md` are the source of truth.

## Run it locally

1. A Supabase project; put its URL and anon key in `crm/.env.local`:
   `VITE_SUPABASE_URL=…`, `VITE_SUPABASE_ANON_KEY=…`
2. `cd crm && npm install && npm run dev -- --port 5180` (5180 keeps clear of Grmlin's 5173).

## Give it its own repo

`cd crm && git init && git add -A && git commit -m "TaRM Pro"`, create the repo on GitHub, push.
Then set `"repo"` in `zbox/sys-business/crm-atomic/tool.json` so `bun run grm:tool pull crm` works
for anyone.

## Hosting

It builds to static files (`npm run build` → `dist/`), so any static host works: Netlify, Cloudflare
Pages, or Coolify's static site option. Supabase stays the backend.
