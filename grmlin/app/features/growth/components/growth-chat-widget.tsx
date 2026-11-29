// Tawk.to live chat (PUBLIC_TAWK_PROPERTY_ID + PUBLIC_TAWK_WIDGET_ID).
// Loads after the page is interactive so it never slows the first paint, and
// only after the visitor accepts cookies (it sets them; see consent.tsx).
import { useEffect } from "react"

import { useConsent } from "~/features/growth/components/growth-consent-banner"
import { publicConfig } from "~/config/public"

export function TawkChat() {
  const tawk = publicConfig.integrations.tawk
  const consent = useConsent()
  useEffect(() => {
    if (!tawk || consent !== "granted") return
    if (document.getElementById("tawk-script")) return
    const script = document.createElement("script")
    script.id = "tawk-script"
    script.async = true
    script.src = `https://embed.tawk.to/${tawk.propertyId}/${tawk.widgetId}`
    script.charset = "UTF-8"
    script.setAttribute("crossorigin", "*")
    document.body.appendChild(script)
  }, [tawk, consent])
  return null
}
