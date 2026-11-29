import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource-variable/funnel-display';
import '@fontsource-variable/funnel-sans';
import './app.css';

import { SafeAreaProvider } from '@docs/components/safe-area-provider';
import { RootProvider } from 'fumadocs-ui/provider/react-router';
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from 'react-router';

import type { Route } from './+types/root';
import NotFound from './routes/not-found';

export const meta: Route.MetaFunction = () => [
  { title: 'Grmlin React Native: shadcn/ui for Expo and React Native' },
  {
    name: 'description',
    content:
      "The React Native kit behind Grmlin: shadcn/ui components for Expo and React Native, in Grmlin's colours.",
  },
];

export const links: Route.LinksFunction = () => [
  { rel: 'icon', href: '/favicon.ico' },
  { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
  { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
];

// A web page has no notch: zero insets, the real size measured after load.
const NO_INSETS = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const SEARCH_LINKS: [string, string][] = [
  ['Docs', '/docs/installation'],
  ['Blocks', '/docs/blocks/authentication'],
  ['Components', '/docs/components/accordion'],
  ['Changelog', '/docs/changelog'],
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="flex min-h-svh flex-col">
        {/* initialMetrics: without it the provider draws nothing until it has
            measured the window, so the prerendered HTML had an empty body and
            Google saw blank pages. */}
        <SafeAreaProvider initialMetrics={NO_INSETS}>
          <RootProvider search={{ links: SEARCH_LINKS, options: { type: 'static' } }}>
            {children}
          </RootProvider>
        </SafeAreaProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  const details =
    import.meta.env.DEV && error instanceof Error ? error.message : 'Something went wrong.';
  return (
    <main className="container mx-auto p-4 pt-16">
      <h1 className="text-2xl font-semibold">Error</h1>
      <p>{details}</p>
    </main>
  );
}
