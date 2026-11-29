// Toolbar and footer pieces for lists (inside a <Section toolbar footer>).
//   toolbar={<SearchField placeholder="Search users…" />}
//   footer={<Pager page={page} pages={pages} />}
// Both live in the URL (?q=, ?page=), so a list can be linked and reloaded.

import { SearchIcon } from "lucide-react"
import { useState } from "react"
import { Form, useSearchParams } from "react-router"
import { Input } from "~ui/primitives/input"

/** Search that sets ?q= (and goes back to page 1) on Enter. */
export function SearchField({ placeholder }: { placeholder: string }) {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get("q") ?? "")
  return (
    <Form
      role="search"
      className="relative w-full max-w-xs"
      onSubmit={(e) => {
        e.preventDefault()
        setParams((p) => {
          const next = new URLSearchParams(p)
          if (query) next.set("q", query)
          else next.delete("q")
          next.delete("page")
          return next
        })
      }}
    >
      <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="pl-8"
      />
    </Form>
  )
}
