# Coolify

A dashboard on your own server that deploys apps from git or Docker, gives each a domain with HTTPS,
and backs up databases. Install it once on a fresh server, then run your tools (Umami, Beszel, the
CRMs) through it, each on its own subdomain.

| | |
| --- | --- |
| Needs | A fresh Ubuntu/Debian server, 2 GB memory minimum (4 GB comfortable), ports 80, 443, 8000 open |
| Source | `bun run grm:tool pull coolify` (only to read it: you install Coolify with its script) |
| License | Apache-2.0 |

How to install it: [AGENTS.md](AGENTS.md).
