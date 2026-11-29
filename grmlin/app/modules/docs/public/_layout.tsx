import { Outlet } from "react-router"

import "~/website.css"

import { DocsHeader } from "../components/docs-header"
import { DocsSidebar } from "../components/docs-sidebar-nav"

// Docs share the website theme (app/website.css, scoped to `.website`) and
// are prerendered like it.
export default function DocsLayout() {
  return (
    <div className="website min-h-svh antialiased">
      <DocsHeader />
      <div className="mx-auto flex max-w-[90rem] gap-10 px-4 lg:px-8">
        <aside className="sticky top-16 hidden styled-scroll h-[calc(100svh-4rem)] w-60 shrink-0 overflow-y-auto py-8 lg:block">
          <DocsSidebar />
        </aside>
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
