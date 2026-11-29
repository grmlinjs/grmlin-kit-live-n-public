import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowUpIcon,
  ExternalLinkIcon,
  LoaderCircleIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"
import { useShellTitle } from "~/shell/shell-title-header"
import { PAGE_FRAME } from "~/shell/shell-page-header"
import QRCode from "qrcode"
import {
  Fragment,
  type ReactNode,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react"
import { Link, useNavigate } from "react-router"
import { toast } from "sonner"

import { useConfirm } from "~ui/shared/shared-confirm-dialog"
import { Button } from "~ui/primitives/button"
import { Field, FieldGroup, FieldLabel } from "~ui/primitives/field"
import { Input } from "~ui/primitives/input"
import { UploadButton } from "~/modules/uploads"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~ui/primitives/select"
import { Toaster } from "~ui/primitives/sonner"
import { Switch } from "~ui/primitives/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~ui/primitives/tabs"
import { Textarea } from "~ui/primitives/textarea"
import { publicConfig } from "~/config/public"
import { useSpace } from "~/features/space/space-current"
import { attempt } from "~/lib/attempt"
import { sitesApi, siteUrl } from "../sites-api"
import { spacePath } from "~grmcore/modules/areas"
import { renderSiteHtml } from "../sites-html-render"
import {
  ACCENTS,
  FONTS,
  SITE_TYPES,
  SOCIALS,
  type SiteContent,
  type SiteDesign,
} from "../sites-site-model"
import { cn } from "~ui/lib/utils"

import type { Route } from "./+types/$id"

export const meta = () => [
  { title: "Edit site" },
  { name: "robots", content: "noindex" },
]

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  // The space layout above checks access; the API checks it again.
  return {
    slug: params.slug,
    site: await sitesApi(params.slug).get(params.id),
  }
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-b pb-6 last:border-0">
      <h3 className="text-sm font-medium">{title}</h3>
      {children}
    </section>
  )
}

const text = (
  label: string,
  value: string,
  onChange: (v: string) => void,
  opts: { multiline?: boolean; placeholder?: string } = {}
) => (
  <Field>
    <FieldLabel>{label}</FieldLabel>
    {opts.multiline ? (
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={opts.placeholder}
        rows={3}
      />
    ) : (
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={opts.placeholder}
      />
    )}
  </Field>
)

export default function SiteEditor({ loaderData }: Route.ComponentProps) {
  useShellTitle("Edit site")
  const { site, slug: space } = loaderData
  const navigate = useNavigate()
  const confirm = useConfirm()
  const { can } = useSpace()
  const [content, setContent] = useState<SiteContent>(site.content)
  const [design, setDesign] = useState<SiteDesign>(site.design)
  const [published, setPublished] = useState(site.published)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [qrSvg, setQrSvg] = useState<string>()
  const url = siteUrl(site.slug, publicConfig.domain)

  const set = (patch: Partial<SiteContent>) => (
    setContent((c) => ({ ...c, ...patch })),
    setDirty(true)
  )
  const setContact = (patch: Partial<SiteContent["contact"]>) =>
    set({ contact: { ...content.contact, ...patch } })
  const setDesignP = (patch: Partial<SiteDesign>) => (
    setDesign((d) => ({ ...d, ...patch })),
    setDirty(true)
  )

  useEffect(() => {
    if (site.type === "vcard")
      void QRCode.toString(url, { type: "svg", margin: 0 }).then(setQrSvg)
  }, [site.type, url])

  // Same renderer as the published page. Deferred: each keystroke rebuilds
  // the page and reloads the iframe, so typing goes first, the preview after.
  const previewContent = useDeferredValue(content)
  const previewDesign = useDeferredValue(design)
  const preview = useMemo(
    () =>
      renderSiteHtml({
        type: site.type,
        content: previewContent,
        design: previewDesign,
        url,
        qrSvg,
        poweredBy: { name: publicConfig.name, url: "#" },
      }),
    [site.type, previewContent, previewDesign, url, qrSvg]
  )

  async function save(patch: { published?: boolean } = {}) {
    setSaving(true)
    try {
      const saved = await sitesApi(space).update(site.id, {
        content,
        design,
        ...patch,
      })
      setPublished(saved.published)
      setDirty(false)
      toast.success(
        patch.published === undefined
          ? "Saved"
          : saved.published
            ? "Published, it's live"
            : "Unpublished"
      )
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  const links = content.links
  const moveLink = (i: number, d: -1 | 1) => {
    const next = [...links]
    ;[next[i], next[i + d]] = [next[i + d]!, next[i]!]
    set({ links: next })
  }

  return (
    <div className={`${PAGE_FRAME} flex flex-col gap-3 py-3`}>
      <header className="flex flex-wrap items-center gap-3 rounded-lg bg-card px-6 py-4 shadow-sm">
        <Button
          variant="outline"
          size="icon-sm"
          render={<Link to={spacePath(space, "sites")} />}
          nativeButton={false}
          aria-label="Back to sites"
        >
          <ArrowLeftIcon />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-medium">
            {content.name || "Untitled"}
          </h1>
          <div className="truncate font-mono text-xs text-muted-foreground">
            {site.slug}.{publicConfig.domain} · {SITE_TYPES[site.type].label}
            {dirty && " · unsaved"}
          </div>
        </div>
        <label
          className="flex items-center gap-2 text-sm"
          title={can("site:publish") ? undefined : "Your role can't publish"}
        >
          <Switch
            checked={published}
            disabled={saving || !can("site:publish")}
            onCheckedChange={(v) => save({ published: v })}
          />
          {published ? "Live" : "Draft"}
        </label>
        {published && (
          <Button
            variant="ghost"
            size="sm"
            render={<a href={url} target="_blank" rel="noreferrer" />}
            nativeButton={false}
          >
            Visit <ExternalLinkIcon />
          </Button>
        )}
        <Button onClick={() => save()} disabled={saving || !dirty}>
          {saving && <LoaderCircleIcon className="animate-spin" />}
          Save
        </Button>
      </header>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,28rem)_1fr] lg:items-start">
        <div className="rounded-lg bg-card p-6 shadow-sm">
          <Tabs defaultValue="content">
            <TabsList className="mb-6">
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="design">Design</TabsTrigger>
            </TabsList>
            <TabsContent value="content" className="flex flex-col gap-6">
              <Section title="About">
                <FieldGroup>
                  {text("Name", content.name, (v) => set({ name: v }))}
                  {text(
                    "Headline",
                    content.headline,
                    (v) => set({ headline: v }),
                    { placeholder: "Founder at Acme" }
                  )}
                  {text("Bio", content.bio, (v) => set({ bio: v }), {
                    multiline: true,
                  })}
                  <Field>
                    <FieldLabel>Photo</FieldLabel>
                    <div className="flex gap-2">
                      <Input
                        value={content.avatar}
                        onChange={(e) => set({ avatar: e.target.value })}
                        placeholder="https://…"
                      />
                      {can("upload:create") && (
                        <UploadButton
                          space={space}
                          maxPx={512}
                          onUploaded={(url) => set({ avatar: url })}
                        />
                      )}
                    </div>
                  </Field>
                </FieldGroup>
              </Section>

              {site.type === "vcard" && (
                <Section title="Contact">
                  <FieldGroup>
                    {text("Company", content.contact.company, (v) =>
                      setContact({ company: v })
                    )}
                    {text("Job title", content.contact.jobTitle, (v) =>
                      setContact({ jobTitle: v })
                    )}
                    {text(
                      "Phone",
                      content.contact.phone,
                      (v) => setContact({ phone: v }),
                      { placeholder: "+1 555 000 0000" }
                    )}
                    {text("Email", content.contact.email, (v) =>
                      setContact({ email: v })
                    )}
                    {text("Address", content.contact.address, (v) =>
                      setContact({ address: v })
                    )}
                    {text(
                      "Opening hours",
                      content.contact.hours,
                      (v) => setContact({ hours: v }),
                      { multiline: true, placeholder: "Mon–Fri 9:00–17:00" }
                    )}
                  </FieldGroup>
                </Section>
              )}

              {site.type === "profile" && (
                <Section title="Sections">
                  {content.sections.map((s, i) => (
                    <div
                      key={i}
                      className="flex flex-col gap-2 rounded-lg bg-background p-3 shadow-2xs"
                    >
                      <div className="flex gap-2">
                        <Input
                          value={s.title}
                          onChange={(e) =>
                            set({
                              sections: content.sections.map((x, j) =>
                                j === i ? { ...x, title: e.target.value } : x
                              ),
                            })
                          }
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Remove section"
                          onClick={() =>
                            set({
                              sections: content.sections.filter(
                                (_, j) => j !== i
                              ),
                            })
                          }
                        >
                          <Trash2Icon />
                        </Button>
                      </div>
                      <Textarea
                        value={s.body}
                        rows={3}
                        onChange={(e) =>
                          set({
                            sections: content.sections.map((x, j) =>
                              j === i ? { ...x, body: e.target.value } : x
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-fit"
                    onClick={() =>
                      set({
                        sections: [
                          ...content.sections,
                          { title: "New section", body: "" },
                        ],
                      })
                    }
                  >
                    <PlusIcon /> Add section
                  </Button>
                </Section>
              )}

              <Section title="Links">
                {links.map((l, i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-2 rounded-lg bg-background p-3 shadow-2xs"
                  >
                    <div className="flex gap-1">
                      <Input
                        value={l.label}
                        placeholder="Label"
                        onChange={(e) =>
                          set({
                            links: links.map((x, j) =>
                              j === i ? { ...x, label: e.target.value } : x
                            ),
                          })
                        }
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={i === 0}
                        onClick={() => moveLink(i, -1)}
                        aria-label="Move up"
                      >
                        <ArrowUpIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={i === links.length - 1}
                        onClick={() => moveLink(i, 1)}
                        aria-label="Move down"
                      >
                        <ArrowDownIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          set({ links: links.filter((_, j) => j !== i) })
                        }
                        aria-label="Remove link"
                      >
                        <Trash2Icon />
                      </Button>
                    </div>
                    <Input
                      value={l.url}
                      placeholder="https://…"
                      onChange={(e) =>
                        set({
                          links: links.map((x, j) =>
                            j === i ? { ...x, url: e.target.value } : x
                          ),
                        })
                      }
                    />
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  onClick={() =>
                    set({ links: [...links, { label: "New link", url: "" }] })
                  }
                >
                  <PlusIcon /> Add link
                </Button>
              </Section>

              <Section title="Socials">
                <FieldGroup>
                  {SOCIALS.map((k) => (
                    <Fragment key={k}>
                      {text(
                        k === "x" ? "X" : k[0]!.toUpperCase() + k.slice(1),
                        content.socials[k] ?? "",
                        (v) => set({ socials: { ...content.socials, [k]: v } }),
                        {
                          placeholder:
                            k === "website"
                              ? "acme.com"
                              : k === "whatsapp"
                                ? "+55 11 99999 9999"
                                : "@handle or URL",
                        }
                      )}
                    </Fragment>
                  ))}
                </FieldGroup>
              </Section>

              {can("site:delete") && (
                <Section title="Danger zone">
                  <Button
                    variant="outline"
                    className="w-fit text-destructive"
                    onClick={async () => {
                      if (
                        !(await confirm({
                          title: "Delete this site?",
                          description: `${site.slug}.${publicConfig.domain} goes offline and the address becomes free.`,
                          destructive: true,
                        }))
                      )
                        return
                      const gone = await attempt(
                        () => sitesApi(space).remove(site.id),
                        "Couldn't delete the site"
                      )
                      if (gone) navigate(spacePath(space, "sites"))
                    }}
                  >
                    <Trash2Icon /> Delete site
                  </Button>
                </Section>
              )}
            </TabsContent>

            <TabsContent value="design" className="flex flex-col gap-6">
              <Section title="Theme">
                <div className="flex gap-2">
                  {(["light", "dark"] as const).map((t) => (
                    <Button
                      key={t}
                      variant={design.theme === t ? "default" : "outline"}
                      size="sm"
                      className="capitalize"
                      onClick={() => setDesignP({ theme: t })}
                    >
                      {t}
                    </Button>
                  ))}
                </div>
              </Section>
              <Section title="Accent colour">
                <div className="flex flex-wrap items-center gap-2">
                  {ACCENTS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={c}
                      onClick={() => setDesignP({ accent: c })}
                      className={cn(
                        "size-8 rounded-full border-2",
                        design.accent === c
                          ? "border-foreground"
                          : "border-transparent"
                      )}
                      style={{ background: c }}
                    />
                  ))}
                  <input
                    type="color"
                    aria-label="Custom colour"
                    value={design.accent}
                    onChange={(e) => setDesignP({ accent: e.target.value })}
                    className="h-8 w-10 cursor-pointer rounded border bg-transparent"
                  />
                </div>
              </Section>
              <Section title="Font">
                <Select
                  value={design.font}
                  onValueChange={(v) =>
                    setDesignP({ font: v as SiteDesign["font"] })
                  }
                >
                  <SelectTrigger className="w-48">
                    <SelectValue>{FONTS[design.font]?.label}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(FONTS) as (keyof typeof FONTS)[]).map((f) => (
                      <SelectItem key={f} value={f}>
                        {FONTS[f].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Section>
            </TabsContent>
          </Tabs>
        </div>

        {/* Stays in view while the form scrolls. */}
        <div className="flex items-start justify-center rounded-lg bg-muted p-4 shadow-2xs md:p-8 lg:sticky lg:top-15">
          <iframe
            title="Preview"
            srcDoc={preview}
            sandbox=""
            className="h-[calc(100svh-12rem)] w-full max-w-sm rounded-[2rem] border-8 border-foreground/10 bg-background shadow-2xl"
          />
        </div>
      </div>
      <Toaster position="bottom-center" />
    </div>
  )
}
