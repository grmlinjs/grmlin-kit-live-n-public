// Studio → API keys: platform keys, for your own scripts and services that
// need the admin API (/api/admin/…, /api/studio/…). Space keys live in each
// space's Settings.
import { ApiKeysCard } from "~/features/api-keys/components/api-keys-card"
import { StudioPage } from "~/features/studio/components/studio-page-layout"

export const meta = () => [{ title: "API keys · Studio" }]

export default function StudioApiKeys() {
  return (
    <StudioPage
      title="API keys"
      description="Platform keys: full admin access to /api/admin/… and /api/studio/…. Keep them on servers only."
    >
      <ApiKeysCard
        url="/api/admin/api-keys"
        example="/api/admin/stats"
        description={
          <>
            Each space can make its own, narrower keys in its Settings. Every
            endpoint is listed at <code>/api/openapi.json</code>.
          </>
        }
      />
    </StudioPage>
  )
}
