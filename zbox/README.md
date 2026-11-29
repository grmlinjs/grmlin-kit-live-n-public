# zbox: the Grmlin toolbox

Everything a one-person business needs around the app, as guides you (or your AI) can read. Each
`sys-` folder is a **system**. **[zbox-map.md](zbox-map.md) lists everything that's here.**

| Folder | System |
| --- | --- |
| `sys-application/` | Parts of the app you choose between: database, payments, email, storage, monitoring, analytics, content |
| `sys-business/` | Open-source tools the business runs on: Umami, Beszel, CRMs, content tools, and the servers (Hostinger, Vultr, Coolify) |
| `sys-hosting/` | Where the app runs: Netlify, Vercel, Cloudflare, Docker |
| `sys-design/` | Theme, brand files, UI kit (ui.grmlin.org) |
| `sys-mobile/` | Phone apps: Capacitor, Expo, RevenueCat, Apple and Google stores |
| `sys-ai/` | MCP servers, agent instructions, AI features |
| `sys-launch/` | Go-live checklist, SEO, listings, legal templates |
| `sys-cli/` | Every `bun run grm:*` command |
| `sys-secrets/` | Your keys and server notes. Git-ignored, never shipped |
| `plans/` · `notes/` · `references/` | The roadmap, working notes, other projects kept for study (git-ignored) |

## Tools

```bash
bun run grm:tools              # every tool, and which ones you've pulled
bun run grm:tool pull umami    # clone it to umami/ beside grmlin/, with its own git
```

A tool's folder here holds its guide: `README.md` (what and why), `AGENTS.md` (how to run it and put
it on a server) and `tool.json`. The tool itself is pulled to the workspace root as its own project.
Grmlin's repo ignores it, and Grmlin never connects to it in code.

Paths like `app/…`, `core/…` or `grmlin.config.ts` in these guides are inside `grmlin/`.
