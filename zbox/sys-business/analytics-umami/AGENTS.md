# Umami: run it, put it on a server, connect it to Grmlin

The code is in `umami/` at the workspace root (`bun run grm:tool pull umami`). It's its own project:
don't import it into Grmlin.

## Try it on this computer

1. `cd umami`, then set `APP_SECRET` in its `docker-compose.yml` (or a `.env` beside it) to a random
   value: `bun run grm:secret`.
2. `docker compose up -d`, then open http://localhost:3000.
3. Sign in as `admin` / `umami` and **change the password straight away**.

## Put it on a server

- **With Coolify:** New resource → Docker Compose → paste `umami/docker-compose.yml`, set the
  secrets, add a domain (e.g. `stats.yourdomain.com`). Coolify adds HTTPS.
- **Plain server:** copy `docker-compose.yml` up, `docker compose up -d`, and put Caddy or nginx in
  front for HTTPS.

Keep its database on the server (the compose file's Postgres). Analytics writes on every page view,
which would keep a Neon database awake.

## Connect it to Grmlin

1. In Umami: Settings → Websites → Add website, then copy its Website ID.
2. In `grmlin/.env.production` (or `.env.local` to test):
   ```
   PUBLIC_UMAMI_SCRIPT_URL=https://stats.yourdomain.com/script.js
   PUBLIC_UMAMI_WEBSITE_ID=<the id>
   ```
3. `grmlin/grmlin.config.ts` → `integrations.analytics` includes `"umami"` (on by default). Counts
   start in production builds.
