// ============================================================
// ⌘K jump menu: go to any page of this area, another space, or your account
// ============================================================
// AppShell renders it when a layout passes `jump` groups, usually the same
// nav lists its sidebar shows. Type to filter, arrows, Enter.
// ============================================================

import { SearchIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router"

import type { ShellNavItem } from "~/shell/shell-types"
import { Button } from "~ui/primitives/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~ui/primitives/command"
import { Kbd } from "~ui/primitives/kbd"
import { SharedFullscreenDialog } from "~ui/shared/shared-fullscreen-dialog"
import { leaveDialog } from "~ui/hooks/use-dialog-history"

export type JumpGroup = { label: string; items: ShellNavItem[] }

export function JumpMenu({ groups }: { groups: JumpGroup[] }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  // Close if the page changes underneath (a link, the back button).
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

  const go = (item: ShellNavItem) => {
    if (item.external) {
      window.open(item.href, "_blank", "noreferrer")
      setOpen(false)
    } else if (item.href === pathname) setOpen(false)
    // Close (its history entry pops), then go: never the other way round.
    else
      leaveDialog(
        "jump",
        () => setOpen(false),
        () => navigate(item.href)
      )
  }

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        className="ml-auto gap-2 font-normal text-muted-foreground"
        aria-label="Jump to a page"
      >
        <SearchIcon />
        <span className="max-sm:hidden">Jump to…</span>
        <Kbd className="max-sm:hidden">⌘K</Kbd>
      </Button>
      <SharedFullscreenDialog
        open={open}
        onOpenChange={setOpen}
        trigger={<span />}
        triggerClassName="hidden"
        historyKey="jump"
      >
        {open && (
          <div className="mx-auto w-full max-w-xl px-4 py-6 sm:px-6">
            <Command className="rounded-lg! bg-card shadow-lg">
              <CommandInput autoFocus placeholder="Jump to a page or space…" />
              <CommandList className="max-h-[60vh]">
                <CommandEmpty>Nothing matches.</CommandEmpty>
                {groups
                  .filter((g) => g.items.length)
                  .map((g) => (
                    <CommandGroup key={g.label} heading={g.label}>
                      {g.items.map((item) => (
                        <CommandItem
                          key={`${g.label}:${item.href}`}
                          value={`${g.label} ${item.label} ${item.href}`}
                          onSelect={() => go(item)}
                        >
                          <item.icon />
                          {item.label}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  ))}
              </CommandList>
            </Command>
          </div>
        )}
      </SharedFullscreenDialog>
    </>
  )
}
