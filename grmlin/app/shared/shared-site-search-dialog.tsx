// ⌘K search across docs, blog and legal pages: in the docs header and the
// website navbar. The index (plain text of every page, `virtual:grmlin/search`,
// built from content/) only downloads the first time search opens.
import MiniSearch from "minisearch"
import { FileTextIcon, SearchIcon } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router"

import { SharedFullscreenDialog } from "~ui/shared/shared-fullscreen-dialog"
import { leaveDialog } from "~ui/hooks/use-dialog-history"
import { Button } from "~ui/primitives/button"
import { Input } from "~ui/primitives/input"
import { Kbd } from "~ui/primitives/kbd"
import { cn } from "~ui/lib/utils"
import type { SearchDocument } from "~grmcore/content"

let indexPromise: Promise<MiniSearch<SearchDocument>> | undefined

function loadIndex() {
  indexPromise ??= import("virtual:grmlin/search").then(({ documents }) => {
    const index = new MiniSearch<SearchDocument>({
      fields: ["title", "section", "text"],
      storeFields: ["title", "url", "collection", "section", "text"],
      searchOptions: {
        boost: { title: 3, section: 1.5 },
        prefix: true,
        fuzzy: 0.2,
      },
    })
    index.addAll(documents)
    return index
  })
  return indexPromise
}

type Hit = SearchDocument & { snippet: string }

function snippet(text: string, query: string) {
  const at = text
    .toLowerCase()
    .indexOf(query.toLowerCase().split(/\s+/)[0] ?? "")
  const start = Math.max(0, at - 40)
  return (start > 0 ? "…" : "") + text.slice(start, start + 140) + "…"
}

export function SiteSearchButton({
  className,
  compact,
}: {
  className?: string
  /** An icon button (the website navbar) instead of the wide search field. */
  compact?: boolean
}) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  // Close once a result has navigated. Closing first would pop the dialog's
  // history entry mid-navigation and cancel it (see use-dialog-history.ts).
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <>
      {compact ? (
        <Button
          variant="ghost"
          size="icon"
          aria-label="Search"
          onClick={() => setOpen(true)}
          onMouseEnter={() => void loadIndex()}
          className={className}
        >
          <SearchIcon />
        </Button>
      ) : (
        <Button
          variant="outline"
          onClick={() => setOpen(true)}
          onMouseEnter={() => void loadIndex()}
          className={cn(
            "w-full justify-start gap-2 font-normal text-muted-foreground sm:w-56",
            className
          )}
        >
          <SearchIcon className="size-4" />
          <span className="flex-1 text-left">Search…</span>
          <Kbd className="max-sm:hidden">⌘K</Kbd>
        </Button>
      )}
      <SharedFullscreenDialog
        open={open}
        onOpenChange={setOpen}
        trigger={<span />}
        triggerClassName="hidden"
        historyKey="siteSearch"
      >
        {open && (
          <SearchPanel
            onSamePage={() => setOpen(false)}
            onLeave={(go) =>
              leaveDialog("siteSearch", () => setOpen(false), go)
            }
          />
        )}
      </SharedFullscreenDialog>
    </>
  )
}

function SearchPanel({
  onSamePage,
  onLeave,
}: {
  onSamePage: () => void
  /** Close the dialog, then run `go` (see leaveDialog). */
  onLeave: (go: () => void) => void
}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const [index, setIndex] = useState<MiniSearch<SearchDocument>>()
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    void loadIndex().then(setIndex)
    inputRef.current?.focus()
  }, [])

  const hits: Hit[] = useMemo(() => {
    if (!index || query.trim().length < 2) return []
    return index
      .search(query)
      .slice(0, 12)
      .map((r) => ({
        ...(r as unknown as SearchDocument),
        snippet: snippet(String(r.text ?? ""), query),
      }))
  }, [index, query])

  useEffect(() => setSelected(0), [query])

  const go = (hit?: Hit) => {
    if (!hit) return
    if (hit.url === window.location.pathname) return onSamePage()
    // Close (its history entry pops), then go: never the other way round.
    onLeave(() => navigate(hit.url))
  }

  return (
    <div className="styled-scroll h-full overflow-y-auto pb-32">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-6 sm:px-6">
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown")
              (e.preventDefault(),
                setSelected((s) => Math.min(s + 1, hits.length - 1)))
            if (e.key === "ArrowUp")
              (e.preventDefault(), setSelected((s) => Math.max(s - 1, 0)))
            if (e.key === "Enter") go(hits[selected])
          }}
          placeholder="Search the docs, blog and pages…"
          aria-label="Search"
          className="h-11 text-base"
        />
        {query.trim().length >= 2 && hits.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No results for “{query}”.
          </p>
        )}
        <ul className="flex flex-col gap-1" role="listbox">
          {hits.map((hit, i) => (
            <li key={hit.id} role="option" aria-selected={i === selected}>
              <button
                type="button"
                onMouseEnter={() => setSelected(i)}
                onClick={() => go(hit)}
                className={cn(
                  "flex w-full gap-3 rounded-lg p-3 text-left transition-colors",
                  i === selected ? "bg-muted" : "hover:bg-muted/50"
                )}
              >
                <FileTextIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">
                    {hit.section ? (
                      <span className="text-muted-foreground">
                        {hit.section} /{" "}
                      </span>
                    ) : null}
                    {hit.title}
                    <span className="ml-2 text-xs text-muted-foreground capitalize">
                      {hit.collection}
                    </span>
                  </span>
                  <span className="line-clamp-2 text-xs text-muted-foreground">
                    {hit.snippet}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
