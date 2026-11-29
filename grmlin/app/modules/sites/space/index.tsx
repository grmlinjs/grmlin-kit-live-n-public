import { ExternalLinkIcon, GlobeIcon, PencilIcon, PlusIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router"

import {
  SharedDialogBody,
  SharedDialogHeading,
} from "~ui/shared/shared-dialog-layout"
import { SharedFullscreenDialog } from "~ui/shared/shared-fullscreen-dialog"
import { Section, SectionEmpty } from "~ui/shared/shared-section-card"
import { StatusBadge } from "~ui/shared/shared-status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~ui/primitives/table"
import { Button } from "~ui/primitives/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "~ui/primitives/field"
import { Input } from "~ui/primitives/input"
import { publicConfig } from "~/config/public"
import { useSpace } from "~/features/space/space-current"
import { PageBody, PageHeader } from "~/shell/shell-page-header"
import { sitesApi, siteUrl } from "../sites-api"
import { spacePath } from "~grmcore/modules/areas"
import { SITE_TYPES, type SiteType } from "../sites-site-model"
import { cn } from "~ui/lib/utils"
import { subdomainProblem as slugProblem } from "~grmcore/hosts"

import type { Route } from "./+types/index"

export const meta = () => [
  { title: "Sites" },
  { name: "robots", content: "noindex" },
]

// The space layout above checks access; the API checks it again.
export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  return { slug: params.slug, sites: await sitesApi(params.slug).list() }
}

/** From a name: "Jane Doe!" → "jane-doe". */
const toSlug = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32)
/** While typing the address: keep a trailing dash so "jane-" can become "jane-doe". */
const typingSlug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/, "")
    .slice(0, 32)

export default function SitesPage({ loaderData }: Route.ComponentProps) {
  const { sites, slug: space } = loaderData
  const navigate = useNavigate()
  const { can } = useSpace()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<SiteType>("links")
  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  // The server's answer for one address. Kept with the address it's about,
  // so a slow answer for "jane" never speaks for "jane2".
  const [checked, setChecked] = useState<{
    slug: string
    problem: string | null
  } | null>(null)
  const [busy, setBusy] = useState(false)
  const local = slug ? slugProblem(slug) : null
  const answer = checked?.slug === slug ? checked : null
  const problem = local ?? answer?.problem ?? null

  // Live availability check while typing the address.
  useEffect(() => {
    if (!slug || local) return
    let current = true
    const t = setTimeout(() => {
      sitesApi(space)
        .checkSlug(slug)
        .then((r) => current && setChecked({ slug, problem: r.problem }))
        .catch(
          (e: Error) => current && setChecked({ slug, problem: e.message })
        )
    }, 300)
    return () => {
      current = false
      clearTimeout(t)
    }
  }, [slug, local, space])

  async function create() {
    setBusy(true)
    try {
      const created = await sitesApi(space).create({ slug, type, name })
      // Replace the dialog's history entry with the editor (see use-dialog-history.ts).
      navigate(spacePath(space, "sites", created.id), { replace: true })
    } catch (e) {
      setChecked({ slug, problem: (e as Error).message })
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Sites"
        description={`Public pages on ${publicConfig.domain} subdomains: link in bio, business card, profile.`}
        actions={
          can("site:create") && (
            <Button
              onClick={() => (
                setName(""),
                setSlug(""),
                setType("links"),
                setChecked(null),
                setOpen(true)
              )}
            >
              <PlusIcon /> New site
            </Button>
          )
        }
      />
      <PageBody>
        <Section title="Your sites" flush>
          {sites.length === 0 ? (
            <SectionEmpty
              icon={<GlobeIcon />}
              title="No sites yet"
              description={
                <>
                  Give yourself (or this business) a page at{" "}
                  <code>your-name.{publicConfig.domain}</code>.
                </>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sites.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {s.slug}.{publicConfig.domain}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {SITE_TYPES[s.type].label}
                    </TableCell>
                    <TableCell>
                      {s.published ? (
                        <StatusBadge tone="green">Live</StatusBadge>
                      ) : (
                        <StatusBadge tone="grey">Draft</StatusBadge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        {s.published && (
                          <Button
                            variant="ghost"
                            size="sm"
                            render={
                              <a
                                href={siteUrl(s.slug, publicConfig.domain)}
                                target="_blank"
                                rel="noreferrer"
                              />
                            }
                            nativeButton={false}
                          >
                            Visit <ExternalLinkIcon />
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          render={<Link to={spacePath(space, "sites", s.id)} />}
                          nativeButton={false}
                        >
                          <PencilIcon /> Edit
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Section>
      </PageBody>

      <SharedFullscreenDialog
        open={open}
        onOpenChange={setOpen}
        trigger={<span />}
        triggerClassName="hidden"
        historyKey="newSite"
      >
        <SharedDialogBody>
          <SharedDialogHeading
            title="New site"
            description="You can change everything later except the address."
          />
          <div className="grid gap-2">
            {(Object.keys(SITE_TYPES) as SiteType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={cn(
                  "rounded-lg bg-card p-4 text-left shadow-xs transition-colors",
                  t === type ? "ring-2 ring-primary" : "hover:bg-muted"
                )}
              >
                <div className="font-medium">{SITE_TYPES[t].label}</div>
                <div className="text-sm text-muted-foreground">
                  {SITE_TYPES[t].description}
                </div>
              </button>
            ))}
          </div>
          <form
            className="flex flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault()
              void create()
            }}
          >
            <Field>
              <FieldLabel htmlFor="site-name">Name on the page</FieldLabel>
              <Input
                id="site-name"
                value={name}
                required
                onChange={(e) => {
                  if (!slug || slug === toSlug(name))
                    setSlug(toSlug(e.target.value))
                  setName(e.target.value)
                }}
                placeholder="Jane Doe"
              />
            </Field>
            <Field data-invalid={problem ? true : undefined}>
              <FieldLabel htmlFor="site-slug">Address</FieldLabel>
              <div className="flex items-center gap-2">
                <Input
                  id="site-slug"
                  value={slug}
                  onChange={(e) => setSlug(typingSlug(e.target.value))}
                  aria-invalid={problem ? true : undefined}
                />
                <span className="shrink-0 text-sm text-muted-foreground">
                  .{publicConfig.domain}
                </span>
              </div>
              {problem ? (
                <FieldError>{problem}</FieldError>
              ) : (
                slug && (
                  <FieldDescription>
                    {answer ? "Available ✓" : "Checking…"}
                  </FieldDescription>
                )
              )}
            </Field>
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={!name || !answer || Boolean(problem) || busy}
              >
                Create site
              </Button>
            </div>
          </form>
        </SharedDialogBody>
      </SharedFullscreenDialog>
    </>
  )
}
