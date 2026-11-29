# Hostinger VPS (the cheap option)

1. Buy a VPS at hostinger.com/vps-hosting. **KVM 2** (2 vCPU / 8 GB) runs Coolify and every tool
   here comfortably. Longer terms are cheaper per month.
2. Choose **Ubuntu 24.04** (plain OS, not a panel template), and add your SSH public key
   (`cat ~/.ssh/id_ed25519.pub`; no key yet: `ssh-keygen -t ed25519`).
3. In hPanel → VPS → Overview, copy the IP. SSH in: `ssh root@<ip>`. Then install Coolify (`../business-os-coolify/AGENTS.md`) or run tools with plain Docker.

Monthly or yearly billing, paid up front.
