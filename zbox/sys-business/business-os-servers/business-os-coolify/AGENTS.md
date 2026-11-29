# Coolify: install it on a server

1. A fresh server (see `../business-os-server-cheap-hostinger` or `../business-os-server-vultr-power`).
2. SSH in as root (or a sudo user) and run Coolify's own installer:
   ```
   curl -fsSL https://cdn.coollabs.io/coolify/install.sh | sudo bash
   ```
3. Open `http://<server-ip>:8000` and create the admin account **straight away** (the first person
   to open it becomes admin).
4. Point a domain at the server (an `A` record), then set it under Settings so the dashboard has HTTPS.

## Add a tool

New resource → **Docker Compose** (paste the tool's `docker-compose.yml`) or **from a git repo**.
Set its environment variables, give it a domain (`stats.yourdomain.com`), deploy. Coolify handles
HTTPS. Umami and Beszel are also in Coolify's one-click service list.

Docs: https://coolify.io/docs
