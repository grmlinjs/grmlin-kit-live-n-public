# Contributing to Grmlin UI

Grmlin UI lives in the Grmlin repo: [github.com/grmlinjs/grmlin-kit-live-n-public](https://github.com/grmlinjs/grmlin-kit-live-n-public). Read the repo's
[CONTRIBUTING.md](../CONTRIBUTING.md) for how to set up, the rules and the pull request checklist.

To work on the UI kit's site and components:

```bash
bun install          # from the repo root: installs every project
bun run ui           # http://localhost:3100
bun run ui:build     # the static site and the component registry
```

Components follow Grmlin.js's own (`grmlin/packages/ui`): change a component there first, then
copy it here and rebuild the registry (`bun run ui:registry`).
