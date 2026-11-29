// The React Native kit's docs site: React Router + Vite, prerendered to static
// files. The live previews are the real React Native components, drawn in the
// browser by react-native-web and styled by NativeWind's classes.
import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

import { remarkFileCode } from './lib/remark-file-code.ts';
import { strongerUtilities } from './lib/vite-stronger-utilities.ts';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/** React Native packages ship code that has to go through Vite (aliases, JSX, .web.js files). */
const NATIVE = [
  /^react-native($|-)/,
  /^@rn-primitives\//,
  /^@react-native/,
  /^nativewind/,
  /^expo/,
  /^@rnr\//,
];

/** React Native's convention: file.web.* wins on the web; ESM (.mjs) before CommonJS (.js). */
const WEB_EXTENSIONS = [
  '.web.tsx',
  '.web.ts',
  '.web.jsx',
  '.web.mjs',
  '.web.js',
  '.tsx',
  '.ts',
  '.jsx',
  '.mjs',
  '.js',
  '.json',
];

/** Every React Native package the components use, pre-bundled (they're CommonJS inside). */
const NATIVE_PACKAGES = [
  '@clerk/expo',
  '@rn-primitives/accordion',
  '@rn-primitives/alert-dialog',
  '@rn-primitives/aspect-ratio',
  '@rn-primitives/avatar',
  '@rn-primitives/checkbox',
  '@rn-primitives/collapsible',
  '@rn-primitives/context-menu',
  '@rn-primitives/dialog',
  '@rn-primitives/dropdown-menu',
  '@rn-primitives/hover-card',
  '@rn-primitives/label',
  '@rn-primitives/menubar',
  '@rn-primitives/navigation-menu',
  '@rn-primitives/popover',
  '@rn-primitives/portal',
  '@rn-primitives/progress',
  '@rn-primitives/radio-group',
  '@rn-primitives/select',
  '@rn-primitives/separator',
  '@rn-primitives/slider',
  '@rn-primitives/slot',
  '@rn-primitives/switch',
  '@rn-primitives/table',
  '@rn-primitives/tabs',
  '@rn-primitives/toast',
  '@rn-primitives/toggle',
  '@rn-primitives/toggle-group',
  '@rn-primitives/toolbar',
  '@rn-primitives/tooltip',
  'expo-auth-session',
  'expo-constants',
  'expo-crypto',
  'expo-haptics',
  'expo-linking',
  'expo-router',
  'expo-web-browser',
  'lucide-react-native',
  'react-native-css-interop',
  'react-native-gesture-handler',
  'react-native-reanimated',
  'react-native-safe-area-context',
  'react-native-screens',
  'react-native-svg',
  'react-native-web',
  'react-native-worklets',
];

const REACT = [
  'react',
  'react-dom',
  'react-dom/server',
  'react-dom/server.edge',
  'react-dom/server.node',
  'react/jsx-runtime',
  'react/jsx-dev-runtime',
  'react-router',
];

const JSX_RUNTIME = [
  'nativewind',
  'nativewind/jsx-runtime',
  'nativewind/jsx-dev-runtime',
  'react-native-css-interop/jsx-runtime',
  'react-native-css-interop/jsx-dev-runtime',
];

/** How dependencies are pre-bundled: .web.js first, and JSX allowed in .js and .mjs (React Native packages ship it). */
const DEPS_BUNDLE = {
  resolve: { extensions: WEB_EXTENSIONS },
  moduleTypes: { '.js': 'jsx' as const, '.mjs': 'jsx' as const },
  // Expo ships TypeScript source that imports types without `import type`.
  shimMissingExports: true,
  transform: { jsx: { importSource: 'nativewind' } },
};

export default defineConfig(({ command, mode }) => ({
  resolve: {
    tsconfigPaths: true,
    alias: [
      { find: /^react-native$/, replacement: 'react-native-web' },
      // react-native-web imports this package's CommonJS build; its ES build bundles cleanly.
      { find: /^inline-style-prefixer\/lib\/(.*)$/, replacement: 'inline-style-prefixer/es/$1' },
      { find: '@docs', replacement: here('.') },
      { find: '@/registry', replacement: here('../../packages/registry/src') },
    ],
    extensions: WEB_EXTENSIONS,
  },
  define: {
    __DEV__: JSON.stringify(mode !== 'production'),
    'process.env.EXPO_OS': JSON.stringify('web'),
    // Some React Native packages use Node's `global`.
    global: 'globalThis',
  },
  // NativeWind turns `className` on React Native components into styles.
  oxc: { jsx: { importSource: 'nativewind' } },
  optimizeDeps: {
    // Build-time only (the search index): never for the browser.
    exclude: ['fumadocs-core/search/server'],
    include: [
      ...JSX_RUNTIME,
      ...NATIVE_PACKAGES,
      '@radix-ui/react-tabs',
      '@radix-ui/react-select',
      '@radix-ui/react-slot',
    ],
    rolldownOptions: {
      ...DEPS_BUNDLE,
    },
  },
  // The build bundles React Native packages too: same rules as pre-bundling.
  build: {
    rolldownOptions: {
      moduleTypes: DEPS_BUNDLE.moduleTypes,
      shimMissingExports: true,
      transform: DEPS_BUNDLE.transform,
    },
  },
  ssr: {
    // The build bundles everything for the one-off prerender (no server runs it
    // later); in dev, only what needs the aliases above.
    noExternal: command === 'build' ? true : [...NATIVE, ...NATIVE_PACKAGES, ...REACT],
    // CommonJS packages: pre-bundled to ESM for the build-time render (with the aliases above).
    optimizeDeps: {
      // React too, so the render and the components share one copy of it.
      include: [...REACT, ...JSX_RUNTIME, ...NATIVE_PACKAGES],
      rolldownOptions: DEPS_BUNDLE,
    },
  },
  // 3200: Grmlin's app is on 5173, the docs on 4321, Grmlin UI on 3100.
  server: { port: 3200 },
  preview: { port: 3200 },
  plugins: [
    fumadocsMdx({
      globalOptions: {
        mdxOptions: {
          rehypeCodeOptions: {
            themes: { light: 'github-dark-default', dark: 'github-dark-default' },
          },
          remarkPlugins: (v) => [remarkFileCode, ...v],
        },
      },
    }),
    tailwindcss(),
    strongerUtilities(),
    reactRouter(),
  ] as Plugin[],
}));
