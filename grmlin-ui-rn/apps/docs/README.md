# The React Native kit's docs site

react-native.grmlin.org: React Router 8 + Vite + Fumadocs, every page prerendered to static
files in `build/client` (Netlify serves them, no server).

```bash
bun run dev      # http://localhost:3200
bun run build    # build/client
```

## How the live previews work

The previews are the real components from `packages/registry`, drawn in the browser by
react-native-web and styled by NativeWind's classes. `vite.config.ts` does what Expo's web
setup would:

- `react-native` is aliased to `react-native-web`, and `file.web.*` wins over `file.*`.
- JSX goes through NativeWind (`jsxImportSource: nativewind`), so `className` works on React
  Native components.
- React Native packages are pre-bundled (they ship CommonJS, and JSX inside `.js` files).
- `lib/vite-stronger-utilities.ts` gives Tailwind's classes one extra class of weight, so they
  beat react-native-web's own default styles (Tailwind 3's `important: "html"` did this before).

The theme is in `app/app.css`: the components' colours (HSL, Grmlin's) and Grmlin's colours for the
docs chrome. `web:` classes apply here; `native:`, `ios:` and `android:` classes don't.

Pages are MDX in `content/docs`. A ```` ```json doc-gen:file ```` block pastes a registry file in
as code (`lib/remark-file-code.ts`), so the code shown is the code that ships.
