import { RootProvider } from "fumadocs-ui/provider/react-router"
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router"

import type { Route } from "./+types/root"
import "./site.css"

import { Toaster } from "@/components/ui/sonner"
import { UiBrand } from "@/registry/components/ui/shared-brand-provider"
import { siteConfig } from "@/config"
import NotFound from "@/routes/not-found"

export const meta: Route.MetaFunction = () => [
  { title: siteConfig.title },
  { name: "description", content: siteConfig.description },
  { property: "og:type", content: "website" },
  { property: "og:site_name", content: siteConfig.name },
  { property: "og:title", content: siteConfig.title },
  { property: "og:description", content: siteConfig.description },
  { property: "og:image", content: `${siteConfig.url}/opengraph-image.png` },
  { name: "twitter:card", content: "summary_large_image" },
]

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico" },
  { rel: "icon", type: "image/png", sizes: "32x32", href: "/favicon-32x32.png" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
]

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="flex min-h-screen flex-col">
        <RootProvider search={{ options: { type: "static" } }}>
          {/* The Grmlin logo in the shared dialog's header, as Grmlin's own app does. */}
          <UiBrand
            logo={
              <>
                <img src="/logo-light.png" alt="Grmlin" className="h-6 w-auto dark:hidden" />
                <img src="/logo-dark.png" alt="Grmlin" className="hidden h-6 w-auto dark:block" />
              </>
            }
          >
            {children}
          </UiBrand>
          <Toaster />
        </RootProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  return <Outlet />
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />
  let details = "Something went wrong."
  let stack: string | undefined
  if (import.meta.env.DEV && error instanceof Error) {
    details = error.message
    stack = error.stack
  }
  return (
    <main className="container mx-auto p-4 pt-16">
      <h1>Error</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full overflow-x-auto p-4">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  )
}
