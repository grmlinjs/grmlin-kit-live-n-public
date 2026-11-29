# Business OS servers

Where your business tools run: one server is enough to start.

| Folder | What |
| --- | --- |
| `business-os-server-cheap-hostinger/` | Hostinger VPS: the most memory for the money |
| `business-os-server-vultr-power/` | Vultr: faster, more regions, hourly billing |
| `business-os-coolify/` | Coolify: install on the server first, then deploy tools through it with domains and HTTPS |

Buy one, SSH in, install Coolify, then add tools through its dashboard. Keep the server's IP, SSH
user and key notes in `zbox/sys-secrets/servers/` (git-ignored).
