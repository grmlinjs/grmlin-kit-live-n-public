// ============================================================
// <Analytics />: one tag for every analytics tool (root.tsx <head>)
// ============================================================
// Enabled in grmlin.config → integrations.analytics + its PUBLIC_* id.
// Production builds only, so local development never pollutes your stats.
// GA4 waits for cookie consent (Consent Mode, see consent.tsx); Umami and
// Plausible are cookieless and need none.
//
// Every tool's automatic page tracking is off. usePageviews() (root.tsx)
// sends one page view per navigation, for website pages only: the app,
// Studio, portals and sign-in pages are never counted, so a space's name in
// /space/<slug>/… never reaches your analytics.
// ============================================================

import { useEffect } from "react"
import { useLocation } from "react-router"

import { GA4_CONSENT_DEFAULT } from "~/features/growth/components/growth-consent-banner"
import { publicConfig } from "~/config/public"

/** Pages that are your customers' business, not your stats. */
const APP_PATHS =
  /^\/(space|studio|account|portal|invite|login|signup|logout|forgot-password|reset-password|verify-email)(\/|$)/

/** Is this a website page (counted), not the app (never counted)? */
export const isTrackedPath = (pathname: string) => !APP_PATHS.test(pathname)

type AnalyticsWindow = Window & {
  umami?: { track: () => void }
  plausible?: (event: string) => void
  gtag?: (...args: unknown[]) => void
}

function trackPageview() {
  const w = window as AnalyticsWindow
  const { umami, plausible, ga4 } = publicConfig.integrations
  if (umami) {
    // Umami has no queue: wait for its script on the first page.
    if (w.umami) w.umami.track()
    else
      document
        .getElementById("grmlin-umami")
        ?.addEventListener("load", () => w.umami?.track(), { once: true })
  }
  // Plausible and gtag queue calls made before their script loads.
  if (plausible) w.plausible?.("pageview")
  if (ga4)
    w.gtag?.("event", "page_view", {
      page_location: window.location.href,
      page_title: document.title,
    })
}

/** One page view per navigation, website pages only (call once, in root.tsx). */
export function usePageviews() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (!import.meta.env.PROD || !isTrackedPath(pathname)) return
    // After the new page's <title> is in place.
    const t = setTimeout(trackPageview, 0)
    return () => clearTimeout(t)
  }, [pathname])
}

export function Analytics() {
  if (!import.meta.env.PROD) return null
  const { umami, plausible, ga4 } = publicConfig.integrations
  return (
    <>
      {umami && (
        <script
          id="grmlin-umami"
          defer
          src={umami.scriptUrl}
          data-website-id={umami.websiteId}
          data-auto-track="false"
        />
      )}
      {plausible && (
        <>
          {/* The manual script variant: no automatic page views. */}
          <script
            defer
            src={plausible.scriptUrl}
            data-domain={plausible.domain}
          />
          <script
            dangerouslySetInnerHTML={{
              __html:
                "window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)};",
            }}
          />
        </>
      )}
      {ga4 && (
        <>
          <script
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${ga4.measurementId}`}
          />
          <script
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}${GA4_CONSENT_DEFAULT}gtag("js",new Date());gtag("config",${JSON.stringify(ga4.measurementId)},{send_page_view:false});`,
            }}
          />
        </>
      )}
    </>
  )
}
