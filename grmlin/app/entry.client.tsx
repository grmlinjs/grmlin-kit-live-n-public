// Browser entry: React Router's default, plus error reporting.
import { startTransition, StrictMode } from "react"
import { hydrateRoot } from "react-dom/client"
import { HydratedRouter } from "react-router/dom"

import { initMonitoring, reportClientError } from "~/lib/monitoring"

initMonitoring()

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      {/* Loader, action and render errors React Router catches. */}
      <HydratedRouter onError={(error) => reportClientError(error)} />
    </StrictMode>
  )
})
