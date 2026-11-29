import { Outlet } from "react-router"

import { WebsiteFrame } from "~/features/website/components/frame/website-frame-layout"

// Website pages are prerendered to static HTML at build time
// (react-router.config.ts), so nothing here may depend on the request.
export default function WebsiteLayout() {
  return (
    <WebsiteFrame>
      <Outlet />
    </WebsiteFrame>
  )
}
