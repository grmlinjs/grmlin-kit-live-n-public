// ============================================================
// Cookie consent: asked only when a tool that sets cookies is on
// ============================================================
// Umami and Plausible don't use cookies, so they never need this. GA4 and
// Tawk do: with either on, website visitors get a small banner, and:
//   - GA4 starts in Google's Consent Mode with everything "denied" (no cookies,
//     cookieless pings only) and switches to "granted" on Accept;
//   - Tawk's chat only loads after Accept.
// The choice is kept in localStorage. "Cookie settings" in the footer reopens it.
// ============================================================

import { useSyncExternalStore } from "react"

import { Button } from "~ui/primitives/button"
import { publicConfig } from "~/config/public"

export type Consent = "granted" | "denied"

const KEY = "grmlin-consent"
const EVENT = "grmlin-consent"

/** Is any cookie-setting tool on? Then the banner is needed. */
export const needsConsent = Boolean(
  publicConfig.integrations.ga4 || publicConfig.integrations.tawk
)

export function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(KEY)
    return v === "granted" || v === "denied" ? v : null
  } catch {
    return null
  }
}

type ConsentWindow = Window & { gtag?: (...args: unknown[]) => void }

function setConsent(value: Consent | null) {
  try {
    if (value) localStorage.setItem(KEY, value)
    else localStorage.removeItem(KEY)
  } catch {
    // private mode: the choice lasts for this page only
  }
  if (value)
    (window as ConsentWindow).gtag?.("consent", "update", {
      analytics_storage: value,
    })
  window.dispatchEvent(new Event(EVENT))
}

/** Show the banner again (the footer's "Cookie settings"). */
export const openCookieSettings = () => setConsent(null)

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb)
  window.addEventListener("storage", cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener("storage", cb)
  }
}

/** The visitor's choice; "pending" while unanswered, or before hydration. */
export function useConsent(): Consent | "pending" {
  return useSyncExternalStore(
    subscribe,
    () => readConsent() ?? "pending",
    () => "pending"
  )
}

/**
 * GA4's inline setup, run before its tag: Consent Mode defaults to denied,
 * or to the stored choice on later visits.
 */
export const GA4_CONSENT_DEFAULT = `(function(){var c="denied";try{if(localStorage.getItem(${JSON.stringify(KEY)})==="granted")c="granted"}catch(e){}gtag("consent","default",{analytics_storage:c,ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"})})();`

const noop = () => () => {}

/** The banner, on website pages (WebsiteFrame). Renders nothing once answered. */
export function CookieConsent() {
  const consent = useConsent()
  // The prerendered page has no banner; it appears once the browser has read storage.
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false
  )
  if (!needsConsent || !hydrated || consent !== "pending") return null
  return (
    <div
      role="dialog"
      aria-label="Cookies"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-xl flex-col gap-3 rounded-lg bg-card p-4 text-sm shadow-lg sm:flex-row sm:items-center"
    >
      <p className="flex-1 text-muted-foreground">
        We use cookies for analytics and chat.{" "}
        <a href="/privacy" className="underline underline-offset-2">
          Privacy policy
        </a>
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setConsent("denied")}
        >
          Decline
        </Button>
        <Button size="sm" onClick={() => setConsent("granted")}>
          Accept
        </Button>
      </div>
    </div>
  )
}
