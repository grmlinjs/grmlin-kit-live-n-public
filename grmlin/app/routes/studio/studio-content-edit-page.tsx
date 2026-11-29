import {
  ArrowLeftIcon,
  ExternalLinkIcon,
  ImageUpIcon,
  LoaderCircleIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { Link, redirect, useNavigate } from "react-router"
import { toast } from "sonner"

import { useConfirm } from "~ui/shared/shared-confirm-dialog"
import { Button } from "~ui/primitives/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~ui/primitives/dropdown-menu"
import { Field, FieldDescription, FieldLabel } from "~ui/primitives/field"
import { Input } from "~ui/primitives/input"
import { Switch } from "~ui/primitives/switch"
import { Textarea } from "~ui/primitives/textarea"
import {
  studio,
  type ContentFile,
  type ContentList,
} from "~/features/studio/studio-api"
import type { ContentField } from "~grmcore/config"

import type { Route } from "./+types/studio-content-edit-page"

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const file = new URL(request.url).searchParams.get("file")
  if (!file) throw redirect("/studio/content")
  const [list, content] = await Promise.all([
    studio<ContentList>("/content"),
    // Gone (deleted, renamed in the IDE)? Back to the list instead of an error.
    studio<ContentFile>(`/content/file?path=${encodeURIComponent(file)}`).catch(
      () => null
    ),
  ])
  if (!content) throw redirect("/studio/content")
  const name = (
    Object.keys(list.collections) as (keyof ContentList["collections"])[]
  ).find((n) => file.startsWith(`${list.collections[n].dir}/`))!
  return {
    file,
    name,
    collection: list.collections[name],
    content,
    entry: list.entries.find((e) => e.file === file),
  }
}

/** Snippets for the Insert menu (the MDX components every file can use). */
const snippets: { label: string; text: string }[] = [
  { label: "Callout", text: `<Callout type="tip">\nYour text.\n</Callout>\n` },
  {
    label: "Steps",
    text: `<Steps>\n\n### First step\n\nDo this.\n\n### Second step\n\nThen this.\n\n</Steps>\n`,
  },
  {
    label: "Tabs",
    text: `<Tabs items={["One", "Two"]}>\n<Tab>First</Tab>\n<Tab>Second</Tab>\n</Tabs>\n`,
  },
  {
    label: "Cards",
    text: `<Cards>\n  <Card title="Title" icon="Rocket" href="/docs">Description.</Card>\n</Cards>\n`,
  },
  {
    label: "Code block",
    text: '```ts title="file.ts"\nconst hello = "world"\n```\n',
  },
  { label: "Install command", text: `<PmInstall pkg="package-name" />\n` },
  {
    label: "File tree",
    text: `<FileTree>\n\n- app/\n  - routes.ts\n\n</FileTree>\n`,
  },
]

function FieldInput({
  name,
  field,
  value,
  onChange,
}: {
  name: string
  field: ContentField
  value: unknown
  onChange: (v: unknown) => void
}) {
  const id = `fm-${name}`
  const upload = useRef<HTMLInputElement>(null)
  const label = (
    <FieldLabel htmlFor={id} className="capitalize">
      {name}
      {field.required && " *"}
    </FieldLabel>
  )
  const hint = field.hint && <FieldDescription>{field.hint}</FieldDescription>

  if (field.type === "boolean") {
    return (
      <Field orientation="horizontal">
        <Switch
          id={id}
          checked={value === true}
          onCheckedChange={(v) => onChange(v)}
        />
        {label}
        {hint}
      </Field>
    )
  }
  if (field.type === "text") {
    return (
      <Field>
        {label}
        <Textarea
          id={id}
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
        />
        {hint}
      </Field>
    )
  }
  if (field.type === "list") {
    return (
      <Field>
        {label}
        <Input
          id={id}
          value={Array.isArray(value) ? value.join(", ") : ""}
          onChange={(e) =>
            onChange(
              e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            )
          }
          placeholder="comma, separated"
        />
        {hint}
      </Field>
    )
  }
  return (
    <Field>
      {label}
      <div className="flex gap-2">
        <Input
          id={id}
          type={
            field.type === "date"
              ? "date"
              : field.type === "number"
                ? "number"
                : "text"
          }
          value={value === undefined || value === null ? "" : String(value)}
          onChange={(e) =>
            onChange(
              field.type === "number"
                ? e.target.value === ""
                  ? undefined
                  : Number(e.target.value)
                : e.target.value
            )
          }
          placeholder={
            field.type === "image"
              ? "/uploads/cover.webp or https://…"
              : field.type === "icon"
                ? "e.g. Rocket"
                : undefined
          }
        />
        {field.type === "image" && (
          <>
            <input
              ref={upload}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                const body = new FormData()
                body.set("file", file)
                try {
                  const res = await studio<{ url: string }>("/upload", {
                    method: "POST",
                    body,
                  })
                  onChange(res.url)
                  toast.success(`Uploaded to public${res.url}`)
                } catch (err) {
                  toast.error((err as Error).message)
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => upload.current?.click()}
              aria-label="Upload image"
            >
              <ImageUpIcon />
            </Button>
          </>
        )}
      </div>
      {hint}
    </Field>
  )
}

export default function StudioContentEdit({
  loaderData,
}: Route.ComponentProps) {
  const { file, collection, content, entry } = loaderData
  const navigate = useNavigate()
  const confirm = useConfirm()
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const [frontmatter, setFrontmatter] = useState<Record<string, unknown>>(
    content.frontmatter
  )
  const [body, setBody] = useState(content.body)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  const save = useCallback(async () => {
    setSaving(true)
    try {
      await studio("/content/file", {
        method: "POST",
        json: { path: file, frontmatter, body },
      })
      setDirty(false)
      toast.success("Saved", { description: file })
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setSaving(false)
    }
  }, [file, frontmatter, body])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        void save()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [save])

  function insert(text: string) {
    const el = bodyRef.current
    const at = el?.selectionStart ?? body.length
    const next = `${body.slice(0, at)}${at && body[at - 1] !== "\n" ? "\n\n" : ""}${text}${body.slice(at)}`
    setBody(next)
    setDirty(true)
    requestAnimationFrame(() => el?.focus())
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 md:px-10">
      <header className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          render={<Link to={`/studio/content?c=${loaderData.name}`} />}
          nativeButton={false}
          aria-label="Back to content"
        >
          <ArrowLeftIcon />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-medium">
            {String(frontmatter.title ?? "Untitled")}
          </h1>
          <p className="truncate font-mono text-xs text-muted-foreground">
            {file}
            {dirty && " · unsaved"}
          </p>
        </div>
        {entry && (
          <Button
            variant="ghost"
            size="sm"
            render={<a href={entry.url} target="_blank" rel="noreferrer" />}
            nativeButton={false}
          >
            View <ExternalLinkIcon />
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={async () => {
            if (
              !(await confirm({
                title: "Delete this file?",
                description: file,
                destructive: true,
              }))
            )
              return
            await studio(`/content/file?path=${encodeURIComponent(file)}`, {
              method: "DELETE",
            })
            toast.success("Deleted")
            navigate(`/studio/content?c=${loaderData.name}`)
          }}
        >
          <Trash2Icon /> Delete
        </Button>
        <Button onClick={save} disabled={saving}>
          {saving && <LoaderCircleIcon className="animate-spin" />}
          Save <kbd className="ml-1 text-xs opacity-60">⌘S</kbd>
        </Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <aside className="flex h-fit flex-col gap-4 rounded-lg bg-card p-4 shadow-sm">
          {Object.entries(collection.fields).map(([name, field]) => (
            <FieldInput
              key={name}
              name={name}
              field={field}
              value={frontmatter[name]}
              onChange={(v) => {
                setFrontmatter((fm) => ({ ...fm, [name]: v }))
                setDirty(true)
              }}
            />
          ))}
        </aside>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Markdown + MDX components
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="outline" size="sm" />}
              >
                <PlusIcon /> Insert
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {snippets.map((s) => (
                  <DropdownMenuItem
                    key={s.label}
                    onClick={() => insert(s.text)}
                  >
                    {s.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <Textarea
            ref={bodyRef}
            value={body}
            onChange={(e) => {
              setBody(e.target.value)
              setDirty(true)
            }}
            spellCheck
            className="min-h-[65vh] resize-y font-mono text-sm leading-relaxed"
            aria-label="Body"
          />
        </div>
      </div>
    </div>
  )
}
