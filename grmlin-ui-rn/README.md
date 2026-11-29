# Grmlin React Native

The React Native kit behind Grmlin, at **react-native.grmlin.org**: shadcn/ui for Expo and React
Native, with NativeWind, in Grmlin's colours.

```bash
bun install
bun run docs          # the docs site (React Router + Vite, :3200): bun --filter @rnr/docs dev
bun run docs:build    # static site → apps/docs/out (what Netlify serves)
bun run showcase      # the Expo app (iOS, Android, web)
```

A Bun workspace (`apps/*`, `packages/*`). `bunfig.toml` keeps packages hoisted into the root
`node_modules`, which Expo's Metro expects. The docs read component source from
`packages/registry` directly.

| Path | What |
| --- | --- |
| `apps/docs` | The docs site: component pages, blocks, install guides. React Router + Vite + Fumadocs, every page prerendered (`build/client`); the previews are the real components through react-native-web |
| `apps/showcase` | The Expo app: every component and block, on a phone or simulator |
| `packages/registry` | The components (NativeWind), examples and blocks |
| `apps/cli` | Founded Labs' CLI source (`@react-native-reusables/cli`), kept as shipped |
| `netlify.toml` | Netlify: Base directory `grmlin-ui-rn`, builds only when this folder changes |

## For now: colours and the home page only

The components are exactly as React Native Reusables ships them. Grmlin has changed their colours
(the theme in `apps/docs/app/global.css`, `apps/showcase/global.css` and `apps/showcase/lib/theme.ts`)
and the site's branding, nothing else. Spacing, sizing and text change later, while building the
Grmlin app in Expo.

## Still to set up

- **Expo account:** the upstream app's Expo project was removed. Run `eas init` in `apps/showcase`
  to create Grmlin's, then set `updates.url` and `extra.eas.projectId` in `app.config.ts`.
- **The preview app:** the docs' QR codes and store buttons point at placeholders in
  `apps/docs/lib/app-links.ts` until a Grmlin app is published.

## Credits

Built on [React Native Reusables](https://github.com/founded-labs/react-native-reusables) by
Founded Labs, MIT licensed. The original copyright stays in [LICENSE](LICENSE).
