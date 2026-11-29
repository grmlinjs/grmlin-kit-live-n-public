# Beszel server monitor

Watches your servers: CPU, memory, disk, network and each Docker container, with alerts by email or
webhook. The hub is the dashboard; each server you watch runs a small agent.

| | |
| --- | --- |
| Get it | `bun run grm:tool pull beszel` → `beszel/` |
| Runs | One container, under 50 MB of memory |
| License | MIT |

Beszel watches **machines**. To check your **website** answers, pair it with an HTTP pinger (Uptime
Kuma, or a free hosted one) on `https://yourdomain.com/api/health`.

How to run it: [AGENTS.md](AGENTS.md).
