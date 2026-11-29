import { LoaderCircleIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { Button } from "~ui/primitives/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "~ui/primitives/field"
import { Input } from "~ui/primitives/input"
import { Textarea } from "~ui/primitives/textarea"
import {
  patchConfig,
  studio,
  type SiteSettings,
  type StudioState,
} from "~/features/studio/studio-api"
import { Section } from "~/features/studio/components/studio-section-card"
import { StudioPage } from "~/features/studio/components/studio-page-layout"

import type { Route } from "./+types/studio-site-page"

export async function clientLoader() {
  const [site, state] = await Promise.all([
    studio<SiteSettings>("/site"),
    studio<StudioState>("/state"),
  ])
  return { site, name: state.config.name, domain: state.config.domain }
}

export default function StudioSite({ loaderData }: Route.ComponentProps) {
  const [site, setSite] = useState(loaderData.site)
  const [identity, setIdentity] = useState({
    name: loaderData.name,
    domain: loaderData.domain,
  })
  const [saving, setSaving] = useState(false)
  const set = (patch: Partial<SiteSettings>) =>
    setSite((s) => ({ ...s, ...patch }))

  async function save() {
    setSaving(true)
    try {
      await studio("/site", { method: "POST", json: site })
      const changed =
        identity.name !== loaderData.name ||
        identity.domain !== loaderData.domain
      if (changed) {
        await patchConfig([
          { path: ["name"], value: identity.name },
          { path: ["domain"], value: identity.domain },
        ])
      }
      toast.success("Site settings saved", {
        description:
          "app/config/site.ts, app/app.css and grmlin.config.ts updated.",
      })
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <StudioPage
      title="Site"
      description="Brand, contact details and the website's accent colour."
      actions={
        <Button onClick={save} disabled={saving}>
          {saving && <LoaderCircleIcon className="animate-spin" />}
          Save
        </Button>
      }
    >
      <Section title="Identity" description="Stored in grmlin.config.ts.">
        <FieldGroup className="p-5">
          <Field>
            <FieldLabel htmlFor="s-name">Product name</FieldLabel>
            <Input
              id="s-name"
              value={identity.name}
              onChange={(e) =>
                setIdentity((i) => ({ ...i, name: e.target.value }))
              }
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="s-domain">Domain</FieldLabel>
            <Input
              id="s-domain"
              value={identity.domain}
              onChange={(e) =>
                setIdentity((i) => ({ ...i, domain: e.target.value }))
              }
              placeholder="acme.com"
            />
            <FieldDescription>
              Used for canonical URLs and the sitemap.
            </FieldDescription>
          </Field>
        </FieldGroup>
      </Section>

      <Section
        title="Brand & contact"
        description="Stored in app/config/site.ts."
      >
        <FieldGroup className="p-5">
          <Field>
            <FieldLabel htmlFor="s-tagline">Tagline</FieldLabel>
            <Input
              id="s-tagline"
              value={site.tagline}
              onChange={(e) => set({ tagline: e.target.value })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="s-desc">Description</FieldLabel>
            <Textarea
              id="s-desc"
              value={site.description}
              onChange={(e) => set({ description: e.target.value })}
              rows={2}
            />
            <FieldDescription>
              Default meta description for search and social cards.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="s-email">Contact email</FieldLabel>
            <Input
              id="s-email"
              type="email"
              value={site.email}
              onChange={(e) => set({ email: e.target.value })}
            />
          </Field>
          {(["github", "x", "youtube", "linkedin"] as const).map((k) => (
            <Field key={k}>
              <FieldLabel htmlFor={`s-${k}`} className="capitalize">
                {k === "x" ? "X (Twitter)" : k === "youtube" ? "YouTube" : k}
              </FieldLabel>
              <Input
                id={`s-${k}`}
                value={site.social[k]}
                onChange={(e) =>
                  set({ social: { ...site.social, [k]: e.target.value } })
                }
                placeholder="https://…"
              />
            </Field>
          ))}
        </FieldGroup>
      </Section>

      <Section
        title="Brand colour"
        description="The `--primary` token in app/app.css (light theme): buttons, links and highlights on the website and in the app. Dark mode keeps its own value in `.dark`."
      >
        <div className="flex flex-wrap items-center gap-4 p-5">
          <span
            className="size-12 rounded-lg border"
            style={{ background: site.primary }}
          />
          <Input
            value={site.primary}
            onChange={(e) => set({ primary: e.target.value })}
            className="max-w-xs font-mono text-xs"
          />
          <input
            type="color"
            aria-label="Pick a colour"
            className="h-9 w-12 cursor-pointer rounded border bg-transparent"
            onChange={(e) => set({ primary: e.target.value })}
          />
          <FieldDescription className="basis-full">
            Any CSS colour: hex, rgb() or oklch().
          </FieldDescription>
        </div>
      </Section>
    </StudioPage>
  )
}
