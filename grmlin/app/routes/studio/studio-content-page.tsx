import { ExternalLinkIcon, PencilIcon, PlusIcon } from "lucide-react"
import { useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router"
import { toast } from "sonner"

import {
  SharedDialogBody,
  SharedDialogHeading,
} from "~ui/shared/shared-dialog-layout"
import { SharedFullscreenDialog } from "~ui/shared/shared-fullscreen-dialog"
import { Badge } from "~ui/primitives/badge"
import { Button } from "~ui/primitives/button"
import { Field, FieldDescription, FieldLabel } from "~ui/primitives/field"
import { Input } from "~ui/primitives/input"
import { studio, type ContentList } from "~/features/studio/studio-api"
import { StudioPage } from "~/features/studio/components/studio-page-layout"
import { cn } from "~ui/lib/utils"
import type { CollectionName } from "~grmcore/content"

import type { Route } from "./+types/studio-content-page"

export async function clientLoader() {
  return studio<ContentList>("/content")
}

const names: CollectionName[] = ["blog", "changelog", "docs", "legal"]
/** What one file of each collection is called in the buttons. */
const NOUN: Record<CollectionName, string> = {
  blog: "blog post",
  changelog: "changelog entry",
  docs: "docs page",
  legal: "legal page",
}
const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

export default function StudioContent({ loaderData }: Route.ComponentProps) {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const active = (
    names.includes(params.get("c") as CollectionName) ? params.get("c") : "blog"
  ) as CollectionName
  const collection = loaderData.collections[active]
  const entries = loaderData.entries.filter((e) => e.collection === active)

  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [folder, setFolder] = useState("")
  const folders = [
    ...new Set(
      entries
        .map((e) => e.file.slice(collection.dir.length + 1).split("/"))
        .filter((p) => p.length > 1)
        .map((p) => p[0]!)
    ),
  ]

  async function create() {
    const slug = slugify(title)
    if (!slug) return
    const file = [
      collection.dir,
      active === "docs" && folder ? folder : null,
      `${slug}.mdx`,
    ]
      .filter(Boolean)
      .join("/")
    const today = new Date().toISOString().slice(0, 10)
    const frontmatter: Record<string, unknown> = { title }
    if (collection.fields.date) frontmatter.date = today
    if (collection.fields.description?.required)
      frontmatter.description = "A short summary."
    if (collection.fields.draft) frontmatter.draft = true
    try {
      await studio("/content/file", {
        method: "POST",
        json: {
          path: file,
          frontmatter,
          body: `Start writing here.\n`,
          create: true,
        },
      })
      toast.success(`Created ${file}`)
      // Replace the dialog's history entry with the editor. (Closing the dialog
      // first would pop that entry and cancel this navigation.)
      navigate(`/studio/content/edit?file=${encodeURIComponent(file)}`, {
        replace: true,
      })
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  return (
    <StudioPage
      title="Content"
      description={
        <>
          MDX files in <code>content/</code>. Edit here or in your IDE; it's the
          same files.
        </>
      }
      actions={
        <Button onClick={() => (setTitle(""), setFolder(""), setOpen(true))}>
          <PlusIcon /> New {NOUN[active]}
        </Button>
      }
    >
      <div className="flex gap-1 border-b">
        {names.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setParams({ c: n })}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-sm capitalize",
              n === active
                ? "border-foreground font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {n}{" "}
            <span className="ml-1 text-xs text-muted-foreground tabular-nums">
              {loaderData.entries.filter((e) => e.collection === n).length}
            </span>
          </button>
        ))}
      </div>

      <div className="divide-y rounded-lg bg-card shadow-sm">
        {entries.length === 0 && (
          <p className="p-6 text-sm text-muted-foreground">Nothing here yet.</p>
        )}
        {entries.map((e) => (
          <div
            key={e.file}
            className="flex flex-wrap items-center gap-3 px-6 py-3"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-sm font-medium">
                {e.frontmatter.title}
                {Boolean(e.frontmatter.draft) && (
                  <Badge variant="outline">draft</Badge>
                )}
              </div>
              <div className="truncate font-mono text-xs text-muted-foreground">
                {e.file}
              </div>
            </div>
            {typeof e.frontmatter.date === "string" && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {e.frontmatter.date}
              </span>
            )}
            <Button
              variant="ghost"
              size="sm"
              render={<a href={e.url} target="_blank" rel="noreferrer" />}
              nativeButton={false}
            >
              View <ExternalLinkIcon />
            </Button>
            <Button
              variant="outline"
              size="sm"
              render={
                <Link
                  to={`/studio/content/edit?file=${encodeURIComponent(e.file)}`}
                />
              }
              nativeButton={false}
            >
              <PencilIcon /> Edit
            </Button>
          </div>
        ))}
      </div>

      <SharedFullscreenDialog
        open={open}
        onOpenChange={setOpen}
        trigger={<span />}
        triggerClassName="hidden"
        historyKey="studioNewEntry"
      >
        <SharedDialogBody>
          <SharedDialogHeading
            title={`New ${NOUN[active]}`}
            description={`Creates an .mdx file in ${collection.dir}.`}
          />
          <form
            className="flex flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault()
              void create()
            }}
          >
            <Field>
              <FieldLabel htmlFor="new-title">Title</FieldLabel>
              <Input
                id="new-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                required
              />
              <FieldDescription>
                File: <code>{slugify(title) || "…"}.mdx</code>
              </FieldDescription>
            </Field>
            {active === "docs" && (
              <Field>
                <FieldLabel htmlFor="new-folder">Section folder</FieldLabel>
                <Input
                  id="new-folder"
                  value={folder}
                  onChange={(e) => setFolder(e.target.value)}
                  list="doc-folders"
                  placeholder="e.g. 2.guides (empty = top level)"
                />
                <datalist id="doc-folders">
                  {folders.map((f) => (
                    <option key={f} value={f} />
                  ))}
                </datalist>
              </Field>
            )}
            <div className="flex justify-end">
              <Button type="submit" disabled={!slugify(title)}>
                Create
              </Button>
            </div>
          </form>
        </SharedDialogBody>
      </SharedFullscreenDialog>
    </StudioPage>
  )
}
