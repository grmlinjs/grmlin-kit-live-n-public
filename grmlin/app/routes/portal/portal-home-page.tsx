// /portal/<slug>: a guest's home. What the space offers them (the pages
// modules add with module.ts → nav.portal) and their account.
import {
  ChevronRightIcon,
  KeyRoundIcon,
  LayersIcon,
  UserIcon,
} from "lucide-react"
import type { ComponentType, SVGProps } from "react"
import { Link, useRouteLoaderData } from "react-router"

import { Section, SectionEmpty } from "~ui/shared/shared-section-card"
import {
  portalNav,
  type clientLoader as portalLoader,
} from "~/routes/portal/portal-layout"

export const meta = () => [
  { title: "Client portal" },
  { name: "robots", content: "noindex" },
]

function LinkRow({
  to,
  icon: Icon,
  label,
  hint,
}: {
  to: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
  label: string
  hint?: string
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 px-6 py-4 transition-colors hover:bg-muted/50"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{label}</span>
        {hint && (
          <span className="block truncate text-xs text-muted-foreground">
            {hint}
          </span>
        )}
      </span>
      <ChevronRightIcon className="size-4 text-muted-foreground" />
    </Link>
  )
}

export default function PortalHome() {
  const data = useRouteLoaderData<typeof portalLoader>(
    "routes/portal/portal-layout"
  )
  if (!data) return null
  const { membership, user } = data
  const first = user.name.split(" ")[0]
  const pages = portalNav(membership).slice(1) // without Home

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-lg bg-card px-6 py-5 shadow-sm">
        <h1 className="text-lg font-medium">
          Welcome{first ? `, ${first}` : ""}
        </h1>
        <p className="text-sm text-muted-foreground">
          You're signed in to {membership.name}'s portal as {user.email}.
        </p>
      </div>

      <Section title={`From ${membership.name}`} flush>
        {pages.length ? (
          pages.map((p) => (
            <LinkRow key={p.href} to={p.href} icon={p.icon} label={p.label} />
          ))
        ) : (
          <SectionEmpty
            icon={<LayersIcon />}
            title="Nothing here yet"
            description={
              import.meta.env.DEV
                ? "Give guests pages with a module: bun run grm:make <id> --portal (shows in dev only)."
                : `${membership.name} hasn't added anything to the portal yet.`
            }
          />
        )}
      </Section>

      <Section title="Your account" flush>
        <LinkRow
          to="/account"
          icon={UserIcon}
          label="Profile"
          hint="Your name and how you appear"
        />
        <LinkRow
          to="/account/security"
          icon={KeyRoundIcon}
          label="Password and security"
          hint="Change your password, turn on two-factor sign-in"
        />
      </Section>
    </div>
  )
}
