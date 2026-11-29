import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
} from "react-router"

import {
  Analytics,
  usePageviews,
} from "~/features/growth/components/growth-analytics-script"
import { SharedBrandLogo } from "~/shared/shared-brand-logo"
import { UiBrand } from "~ui/shared/shared-brand-provider"
import { ConfirmProvider } from "~ui/shared/shared-confirm-dialog"
import { SaveFeedbackProvider } from "~ui/shared/shared-save-feedback"
import { ThemeScript } from "~ui/shared/shared-theme-toggle"
import { TooltipProvider } from "~ui/primitives/tooltip"
import { siteConfig } from "~/config/site"

import type { Route } from "./+types/root"
import "./app.css"

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "any" },
  {
    rel: "icon",
    type: "image/png",
    sizes: "32x32",
    href: "/favicon-32x32.png",
  },
  {
    rel: "icon",
    type: "image/png",
    sizes: "16x16",
    href: "/favicon-16x16.png",
  },
  { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
]

export function meta() {
  return [
    { title: siteConfig.name },
    { name: "description", content: siteConfig.description },
  ]
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <ThemeScript />
        <Meta />
        <Links />
        <Analytics />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  usePageviews()
  return (
    <UiBrand logo={<SharedBrandLogo variant="full" size="sm" />}>
      <TooltipProvider>
        <ConfirmProvider>
          <SaveFeedbackProvider>
            <Outlet />
          </SaveFeedbackProvider>
        </ConfirmProvider>
      </TooltipProvider>
    </UiBrand>
  )
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!"
  let details = "An unexpected error occurred."
  let stack: string | undefined

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error"
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message
    stack = error.stack
  }

  return (
    <main className="container mx-auto p-4 pt-16">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full overflow-x-auto p-4">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  )
}
