# sys-business

Open-source tools a one-person business runs on beside the Grmlin app: analytics, monitoring, CRMs,
content, and the servers they live on. Each folder is a **guide**: `README.md` (what it is and why),
`AGENTS.md` (how to run it and put it on a server, for you or your AI) and a `tool.json`.

```bash
bun run grm:tools              # everything, and which ones you've pulled
bun run grm:tool pull umami    # clone it to umami/ beside grmlin/, with its own git
```

A pulled tool is **its own project**: it runs on its own, updates with its own `git pull`, and
Grmlin's repo ignores its folder. Grmlin doesn't connect to it in code. Where a tool feeds the app
(Umami's script URL, say) the guide says which values go in `grmlin/.env`.

| Folder | Tool |
| --- | --- |
| `analytics-umami/` | Umami: website analytics, no cookies |
| `uptime-beszel/` | Beszel: server monitoring |
| `crm-wacrm/` | WaCRM: WhatsApp CRM |
| `crm-atomic/` | TaRM Pro: your CRM (Atomic CRM) |
| `content-operations/openemoji/` | OpenMoji: emoji |
| `business-os-servers/` | Hostinger, Vultr and Coolify: where the tools run |

## Your own changes

Fork the tool on GitHub, point the pulled folder's `origin` at your fork, and keep the original as
`upstream` to pull fixes. When it's ready for others, set `repo` in its `tool.json` to your fork.

## Add a tool

Make a folder with `tool.json` (`name`, `title`, `summary`, `license`, `homepage`, `repo`), a
`README.md` and an `AGENTS.md`, and add a line to `zbox/zbox-map.md`.
