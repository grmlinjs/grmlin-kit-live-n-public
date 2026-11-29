import { HomeLayout } from "fumadocs-ui/layouts/home"
import { Link } from "react-router"

import { baseOptions } from "@/lib/layout.shared"

export function meta() {
  return [{ title: "Not found · Grmlin UI" }, { name: "robots", content: "noindex" }]
}

export default function NotFound() {
  return (
    <HomeLayout {...baseOptions}>
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-24 text-center">
        <h1 className="text-2xl font-semibold">That page isn't here</h1>
        <p className="text-fd-muted-foreground">It may have moved. Try the components list.</p>
        <Link to="/docs/components/accordion" className="text-sm font-medium underline">
          Browse the components
        </Link>
      </div>
    </HomeLayout>
  )
}
