# Grmlin workspace: what lives where

The owner's workspace for building Grmlin. Developers who download Grmlin get only `grmlin/`, so
anything they need must live there. **The app's rules are in [grmlin/AGENTS.md](grmlin/AGENTS.md):
read them before changing the app.**

| Path | What | Ships to developers? | Git |
| --- | --- | --- | --- |
| `grmlin/` | **The app**, Grmlin.js: almost all coding happens here | Yes: this is the download | This repo |
| `grmlin-docs/` | **The documentation, and the truth.** The docs.grmlin.org site (static). Plan: `grmlin-docs/zbox/project.md` | No (it's the website; not in the public repo) | This repo |
| `grmlin-ui/` | **The UI kit**, Grmlin UI (React Router 8 static site + Fumadocs, Base UI components, from basecn, MIT) for ui.grmlin.org. `bun run ui` → :3100 | No (it's the website and the component registry) | This repo |
| `grmlin-ui-rn/` | **The React Native kit** (react-native.grmlin.org): React Native Reusables (MIT, Founded Labs), a Bun workspace. `apps/docs` is the docs site, React Router + Vite like the others, prerendered (`bun run docs` in grmlin-ui-rn, :3200), `apps/showcase` the Expo app, `packages/registry` the components | No (it's the website and the registry) | This repo |
| `grmlin-free/` | **The free library and the guides**: grmlin.org/free-starter-kits, the section pages (`/react-native-starter-kits/grmlin-shoes`…) and grmlin.org/guides (MDX in `app/guides/`). Its own small static site (React Router + Vite, prerendered, `bun run free` → :3300); grmlin.org shows it through `PROXY_SITE` + `PROXY_PATHS`. Add things in `app/data/library.ts`, screenshots in `app/shots/<slug>/` | No (it's pages on grmlin.org; not in the public repo) | This repo |
| `zbox/` | The owner's toolbox: guides, plans, notes, secrets. Start at `zbox/zbox-map.md` | No | This repo |
| `umami/`, `crm/`, … | Tools pulled with `bun run grm:tools` / `grm:tool pull <name>` | No | Their own; ignored here |
| `package.json` | Shortcuts: every `grmlin/` script runs from here, plus `grm:tools` / `grm:tool` `docs` / `docs:build` / `docs:preview` (the docs site, :4321), `ui` / `ui:build` / `ui:registry` (the UI kit, :3100) and `rn` / `rn:build` / `rn:showcase` (the React Native kit, :3200), `free` / `free:build` (the free library, :3300) | No | This repo |

## Rules

**The workspace rules are in [`.rules`](.rules)** (no turbo, no Next.js, Bun everywhere, docs with
every change, deploy only when asked…). **The app's rules are in [grmlin/AGENTS.md](grmlin/AGENTS.md).**
