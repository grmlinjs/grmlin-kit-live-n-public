# Vultr (the power option)

1. Sign up at vultr.com, then **Deploy → Cloud Compute**.
2. Pick **High Performance**, 2 vCPU / 4 GB (enough for Coolify plus Umami, Beszel and a CRM),
   **Ubuntu 24.04**, and the region nearest your Neon database.
3. Under **SSH Keys**, add your public key (`cat ~/.ssh/id_ed25519.pub`; no key yet:
   `ssh-keygen -t ed25519`).
4. Deploy, copy the server's IP. SSH in: `ssh root@<ip>`. Then install Coolify (`../business-os-coolify/AGENTS.md`) or run tools with plain Docker.

Hourly billing: delete the server and you stop paying.
