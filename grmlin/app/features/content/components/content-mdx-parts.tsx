// ============================================================
// Components available in every .mdx file, no imports needed
// ============================================================
//   <Callout type="tip">…</Callout>          note | tip | warning | danger
//   <Steps> ### First … ### Second … </Steps>
//   <Tabs items={["npm", "bun"]}><Tab>…</Tab><Tab>…</Tab></Tabs>
//   <Cards><Card title="…" href="/docs/…" icon="Rocket">…</Card></Cards>
//   <FileTree> - app/ … (a markdown list) </FileTree>
//   <PmInstall pkg="better-auth" dev />       install command per package manager
//   <Badge>New</Badge>  <Kbd>⌘K</Kbd>
// Code fences get highlighting, a copy button and an optional title:
//   ```ts title="app/routes.ts"
// ============================================================

import {
  CheckIcon,
  CircleAlertIcon,
  CopyIcon,
  InfoIcon,
  LightbulbIcon,
  TriangleAlertIcon,
  type LucideIcon,
} from "lucide-react"
import {
  Children,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react"

import { Link } from "~/features/website/components/parts/website-parts-link-shims"
import { contentIcons } from "~/features/content/content-icons"
import { Badge } from "~ui/primitives/badge"
import { Kbd } from "~ui/primitives/kbd"
import {
  Tabs as UiTabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "~ui/primitives/tabs"
import { cn } from "~ui/lib/utils"

// ── Code ────────────────────────────────────────────────────

function CopyButton({ getText }: { getText: () => string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      aria-label="Copy code"
      onClick={() => {
        void navigator.clipboard.writeText(getText()).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        })
      }}
      className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {copied ? (
        <CheckIcon className="size-3.5" />
      ) : (
        <CopyIcon className="size-3.5" />
      )}
    </button>
  )
}

/** Wraps Shiki's <pre>: frame, optional title bar, copy button. */
function CodeBlock({
  className,
  children,
  ...props
}: ComponentProps<"pre"> & { "data-title"?: string }) {
  const ref = useRef<HTMLPreElement>(null)
  const title = props["data-title"]
  return (
    <figure className="not-prose group relative my-6 overflow-hidden rounded-xl border bg-card text-sm">
      {title && (
        <figcaption className="flex h-10 items-center justify-between border-b px-4 font-mono text-xs text-muted-foreground">
          {title}
          <CopyButton getText={() => ref.current?.innerText ?? ""} />
        </figcaption>
      )}
      {!title && (
        <div className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <CopyButton getText={() => ref.current?.innerText ?? ""} />
        </div>
      )}
      <pre
        ref={ref}
        className={cn(className, "overflow-x-auto p-4 leading-relaxed")}
        {...props}
      >
        {children}
      </pre>
    </figure>
  )
}

// ── Callout ─────────────────────────────────────────────────

const calloutStyles = {
  note: {
    icon: InfoIcon,
    className: "border-info/30 bg-info/5 [&>svg]:text-info",
  },
  tip: {
    icon: LightbulbIcon,
    className: "border-success/30 bg-success/5 [&>svg]:text-success",
  },
  warning: {
    icon: TriangleAlertIcon,
    className: "border-warning/40 bg-warning/5 [&>svg]:text-warning-text",
  },
  danger: {
    icon: CircleAlertIcon,
    className:
      "border-destructive/40 bg-destructive/5 [&>svg]:text-destructive",
  },
} satisfies Record<string, { icon: LucideIcon; className: string }>

export function Callout({
  type = "note",
  title,
  children,
}: {
  type?: keyof typeof calloutStyles
  title?: string
  children: ReactNode
}) {
  const { icon: Icon, className } = calloutStyles[type]
  return (
    <div
      className={cn(
        "not-prose my-6 flex gap-3 rounded-xl border p-4 text-sm leading-relaxed",
        className
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 [&_a]:underline [&_a]:underline-offset-4 [&_code]:font-mono [&_code]:text-[0.85em] [&_p+p]:mt-2">
        {title && <p className="mb-1 font-medium">{title}</p>}
        {children}
      </div>
    </div>
  )
}

// ── Steps ───────────────────────────────────────────────────

/** Numbers each `###` heading inside it and draws a line between steps. */
export function Steps({ children }: { children: ReactNode }) {
  return <div className="mdx-steps my-8 ml-4 border-l pl-8">{children}</div>
}

// ── Tabs ────────────────────────────────────────────────────

export function Tab({ children }: { children: ReactNode }) {
  return <>{children}</>
}

export function Tabs({
  items,
  children,
}: {
  items: string[]
  children: ReactNode
}) {
  const panels = Children.toArray(children).filter(
    isValidElement
  ) as ReactElement[]
  return (
    <UiTabs defaultValue={items[0]} className="not-prose my-6">
      <TabsList>
        {items.map((item) => (
          <TabsTrigger key={item} value={item}>
            {item}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((item, i) => (
        <TabsContent
          key={item}
          value={item}
          className="prose max-w-none prose-neutral dark:prose-invert [&>figure:first-child]:mt-2"
        >
          {panels[i]}
        </TabsContent>
      ))}
    </UiTabs>
  )
}

// ── Package manager install ────────────────────────────────

const PM_KEY = "grmlin-pm"
const managers = ["bun", "npm", "pnpm", "yarn"] as const
type Manager = (typeof managers)[number]

function installCommand(pm: Manager, pkg: string, dev?: boolean) {
  const flag = dev ? (pm === "npm" ? " --save-dev" : " -D") : ""
  return pm === "npm" ? `npm install ${pkg}${flag}` : `${pm} add ${pkg}${flag}`
}

export function PmInstall({ pkg, dev }: { pkg: string; dev?: boolean }) {
  const [pm, setPm] = useState<Manager>("bun")
  useEffect(() => {
    const saved = localStorage.getItem(PM_KEY) as Manager | null
    if (saved && managers.includes(saved)) setPm(saved)
  }, [])
  const command = installCommand(pm, pkg, dev)
  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border bg-card text-sm">
      <div className="flex items-center justify-between border-b px-2">
        <div className="flex">
          {managers.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setPm(m)
                localStorage.setItem(PM_KEY, m)
              }}
              className={cn(
                "border-b-2 px-3 py-2 font-mono text-xs transition-colors",
                m === pm
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {m}
            </button>
          ))}
        </div>
        <CopyButton getText={() => command} />
      </div>
      <pre className="overflow-x-auto p-4 font-mono">{command}</pre>
    </div>
  )
}

// ── Cards ───────────────────────────────────────────────────

export function Cards({ children }: { children: ReactNode }) {
  return (
    <div className="not-prose my-6 grid gap-4 sm:grid-cols-2">{children}</div>
  )
}

export function Card({
  title,
  href,
  icon,
  children,
}: {
  title: string
  href?: string
  /** An icon name from features/content/content-icons.ts, e.g. "Rocket". */
  icon?: string
  children?: ReactNode
}) {
  const Icon = icon ? contentIcons[icon] : undefined
  const body = (
    <div className="h-full rounded-xl border bg-card p-5 transition-colors hover:bg-muted/50">
      {Icon && <Icon className="mb-3 size-5 text-muted-foreground" />}
      <p className="font-medium">{title}</p>
      {children && (
        <div className="mt-1 text-sm leading-snug text-muted-foreground">
          {children}
        </div>
      )}
    </div>
  )
  return href ? (
    <Link href={href} className="block">
      {body}
    </Link>
  ) : (
    body
  )
}

// ── File tree ───────────────────────────────────────────────

/** Wrap a nested markdown list; names ending in "/" are folders. */
export function FileTree({ children }: { children: ReactNode }) {
  return (
    <div className="mdx-filetree not-prose my-6 rounded-xl border bg-card p-4 font-mono text-sm">
      {children}
    </div>
  )
}

// ── Links ───────────────────────────────────────────────────

function Anchor({ href = "", ...props }: ComponentProps<"a">) {
  return <Link href={href} {...props} />
}

export const mdxComponents = {
  pre: CodeBlock,
  a: Anchor,
  Callout,
  Steps,
  Tabs,
  Tab,
  PmInstall,
  Cards,
  Card,
  FileTree,
  Badge,
  Kbd,
}
