// Server render entry. Uses web streams (renderToReadableStream), so the same
// file runs on Node (SSR server, prerendering) and on Cloudflare Workers.
// Prerender, bot and SPA-mode requests wait for all content (lazy MDX pages)
// so the static HTML holds the full page, in order, for crawlers.
import type { EntryContext, RouterContextProvider } from "react-router"
import { ServerRouter } from "react-router"
import { isbot } from "isbot"
import { renderToReadableStream } from "react-dom/server"

import { reportError } from "~grmcore/server/monitoring/report.server"

export const streamTimeout = 5_000

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
  _loadContext: RouterContextProvider
) {
  // https://httpwg.org/specs/rfc9110.html#HEAD
  if (request.method.toUpperCase() === "HEAD") {
    return new Response(null, {
      status: responseStatusCode,
      headers: responseHeaders,
    })
  }

  let shellRendered = false
  const userAgent = request.headers.get("user-agent")
  const waitForAll =
    (userAgent && isbot(userAgent)) ||
    routerContext.isSpaMode ||
    request.headers.get("X-React-Router-Prerender") === "yes"

  // Abort after `streamTimeout` so rejected boundaries still get flushed.
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), streamTimeout + 1000)

  const body = await renderToReadableStream(
    <ServerRouter context={routerContext} url={request.url} />,
    {
      signal: controller.signal,
      onError(error: unknown) {
        responseStatusCode = 500
        // Errors before the shell reject and are logged by React Router.
        if (shellRendered) console.error(error)
      },
    }
  )
  shellRendered = true
  if (waitForAll) await body.allReady
  void body.allReady.finally(() => clearTimeout(timeout))

  responseHeaders.set("Content-Type", "text/html")
  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  })
}

/** Loader/action/render errors on the server (SSR mode). Aborted requests are noise. */
export function handleError(error: unknown, { request }: { request: Request }) {
  if (request.signal.aborted) return
  console.error(error)
  void reportError(error, { request })
}
