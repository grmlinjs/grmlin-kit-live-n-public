// /blog/… looks like the rest of the website.
import { Outlet } from "react-router"

import { WebsiteFrame } from "~/features/website/components/frame/website-frame-layout"

export default function BlogLayout() {
  return (
    <WebsiteFrame>
      <Outlet />
    </WebsiteFrame>
  )
}
