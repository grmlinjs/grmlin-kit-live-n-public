# Umami analytics

Website analytics without cookies, so no consent banner. You own the data. Grmlin's website already
supports it (`grmlin/app/components/growth/analytics.tsx`): it counts website pages only, never the app.

| | |
| --- | --- |
| Get it | `bun run grm:tool pull umami` → `umami/` beside `grmlin/` |
| Runs | Umami + Postgres (its own `docker-compose.yml`), about 300 MB of memory |
| Costs | Nothing beyond a server. Umami Cloud has a free tier if you'd rather not host it |
| License | MIT |

How to run it and connect it: [AGENTS.md](AGENTS.md).
