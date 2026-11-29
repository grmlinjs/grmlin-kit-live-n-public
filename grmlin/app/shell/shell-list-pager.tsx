// Toolbar and footer pieces for lists (inside a <Section toolbar footer>).
//   toolbar={<SearchField placeholder="Search users…" />}
//   footer={<Pager page={page} pages={pages} />}
// Both live in the URL (?q=, ?page=), so a list can be linked and reloaded.

import { useSearchParams } from "react-router"
import { Button } from "~ui/primitives/button"

/** "1 — 25 of 80 · Previous · Next", driven by ?page=. */
export function Pager({
  page,
  pageSize,
  total,
}: {
  page: number
  pageSize: number
  total: number
}) {
  const [, setParams] = useSearchParams()
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const go = (n: number) =>
    setParams((p) => {
      const next = new URLSearchParams(p)
      if (n > 1) next.set("page", String(n))
      else next.delete("page")
      return next
    })
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(total, page * pageSize)
  return (
    <>
      <span className="text-sm text-muted-foreground tabular-nums">
        {from}–{to} of {total}
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => go(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= pages}
          onClick={() => go(page + 1)}
        >
          Next
        </Button>
      </div>
    </>
  )
}
