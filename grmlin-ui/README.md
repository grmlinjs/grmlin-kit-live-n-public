# Grmlin UI

The UI kit behind Grmlin.js, at **ui.grmlin.org**: shadcn/ui components rebuilt on
[Base UI](https://base-ui.com/), with examples for each one. Copy them into any React app with the
shadcn CLI. Built with React Router 8 (a static site, every page prerendered) and Fumadocs.

```bash
bun install
bun run dev              # http://localhost:3100 (from the workspace root: bun run ui)
bun run build            # static site → build/client (upload it to any host)
bun run preview          # serve build/client to check it
bun run typecheck
bun run registry:build   # registry.json → public/r/*.json (what the CLI installs)
```

## Install a component in your app

Add the registry to your `components.json` once:

```json
"registries": { "@grmlin": "https://ui.grmlin.org/r/{name}.json" }
```

Then: `npx shadcn@latest add @grmlin/button`.

## Where things are

| Path | What |
| --- | --- |
| `app/registry/components/ui/` | The components themselves (what the registry ships). Copies of `grmlin/packages/ui/primitives/` (stock names) and `grmlin/packages/ui/shared/` (Grmlin's own, all `shared-*`), with imports rewritten to `@/registry/…` and `@/lib/utils` |
| `registry.json` | The registry: every component, its files and dependencies. Rebuild `public/r` after changing it |
| `content/docs/` | The documentation pages (MDX), read by Fumadocs (`app/lib/source.ts`) |
| `app/components/demo/` | The live examples on each page. `app/registry/__index__.tsx` maps names to files |
| `app/routes/` | Pages: home, `docs/*`, the search index, `llms.txt`, the `.md` copies, 404 |
| `react-router.config.ts` | Static output: which pages are prerendered |
| `app/config.ts` | Name, address (ui.grmlin.org), GitHub link (empty until the repo is public) |
| `app/lib/layout.shared.tsx` | Header: logo, links |
| `app/app.css` | Grmlin's theme: the same file as `grmlin/app/app.css` (keep them identical) |
| `app/site.css` | The site's stylesheet: Grmlin's theme, then Fumadocs, then the site's extras |
| `public/` | Logos, favicons, the share image, and `r/` (the built registry) |

How it works without a server:

- **Examples:** each example's code is bundled as text and highlighted in the browser.
- **Search:** the index is built into a static file (`/api/search`).
- **AI copies:** `llms.txt`, `llms-full.txt` and `/llms.mdx/docs/<page>.md` are prerendered files.

## Where it's going

- **Grmlin UI follows Grmlin.** The design in `grmlin/packages/ui` (Grmlin's look on Base UI) is
  the reference. The components shared with Grmlin are copies of its files, under the same names.
  The docs sidebar has the same two sections as Grmlin's kit: **Grmlin parts** (the `shared-*`
  files: dialogs, loading, save feedback, section card, status badge) and **Primitives** (stock
  shadcn). Change a component in Grmlin first, then copy it here and run `bun run registry:build`. The kit-only extras (autocomplete, form, form-tanstack,
  separator-extended, drawer-base, sheet) keep basecn's API.
- **React Native:** NativeWind and NativeWind UI for Expo and native apps. Placeholder:
  [native/README.md](native/README.md).

## Credits

Grmlin UI started as [basecn](https://github.com/akash3444/basecn) by Akash Moradiya, MIT licensed.
The original copyright stays in [LICENSE](LICENSE). Docs by [Fumadocs](https://fumadocs.dev).
