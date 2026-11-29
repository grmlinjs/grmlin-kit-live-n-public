# sys-secrets

Secrets outside the app's own `.env` files: your accounts' keys and notes, server logins
(`servers/`), keys for the tools you run (`tools/`). Put them here, not in a tool's guide.

**Git-ignored, never shipped, never deployed.** Only this README is tracked. Keep a backup in a
password manager. The Grmlin app's own keys stay in `grmlin/.env.local` and
`grmlin/.env.production` (Studio → Credentials).
