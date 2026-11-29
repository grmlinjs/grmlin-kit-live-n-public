# Beszel: run it and watch your servers

The code is in `beszel/` (`bun run grm:tool pull beszel`). You don't need to build it: the project
publishes the image `henrygd/beszel`.

## Run the hub

- Compose files: `beszel/supplemental/docker/hub/docker-compose.yml` (hub only) and
  `beszel/supplemental/docker/same-system/docker-compose.yml` (hub + agent on one server).
- `docker compose up -d` in that folder, open port 8090, create the admin account.
- On a server: paste the same compose into Coolify (Docker Compose resource) and give it a domain.

## Add a server to watch

In the hub: **Add system**. It shows the one-line agent command (or compose snippet) for that
server, with its key filled in. Run it on the server.

## Alerts

Settings → Notifications: email (SMTP; Resend works) or a webhook (Slack, Discord, ntfy).
