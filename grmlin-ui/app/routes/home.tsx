import { HomeLayout } from "fumadocs-ui/layouts/home"
import { ArrowRight, CheckIcon, CopyIcon } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"

import { GrmHomeHeader } from "@/components/home/grm-home-header"
import FloatingPreviews from "@/components/home/preview-grid"
import { AnimatedGridPattern } from "@/components/magicui/animated-grid-pattern"
import { baseOptions } from "@/lib/layout.shared"
import { SITE_URL, seo } from "@/lib/seo"
import { cn } from "@/lib/utils"

export function meta() {
  return seo({
    title: "Grmlin UI: free React components on Base UI",
    description:
      "Free, MIT-licensed React components in the style of shadcn/ui, built on Base UI and Tailwind CSS: buttons, dialogs, forms, tables and more. Copy them in with the CLI.",
    path: "/",
    jsonLd: [
      {
        "@type": "SoftwareSourceCode",
        name: "Grmlin UI",
        description: "Free React UI components in the style of shadcn/ui, built on Base UI and Tailwind CSS.",
        url: SITE_URL,
        programmingLanguage: "TypeScript",
        runtimePlatform: "React",
        license: "https://opensource.org/licenses/MIT",
        isAccessibleForFree: true,
        publisher: { "@type": "Organization", name: "Grmlin", url: "https://grmlin.org" },
      },
    ],
  })
}

const INSTALL = "npx shadcn@latest add @grmlin/button"

function InstallCommand() {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(INSTALL)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
      className="group flex max-w-full items-center gap-3 border border-[oklch(0.928_0.008_106.5/0.3)] px-4 py-2.5 font-mono text-sm text-[oklch(0.928_0.008_106.5/0.78)] transition-colors hover:text-[oklch(0.928_0.008_106.5)]"
      aria-label="Copy the install command"
    >
      <span className="text-[oklch(0.723_0.219_149.579)]">$</span>
      <span className="truncate">{INSTALL}</span>
      {copied ? (
        <CheckIcon className="size-4 text-primary" />
      ) : (
        <CopyIcon className="size-4 opacity-60 group-hover:opacity-100" />
      )}
    </button>
  )
}

export default function HomePage() {
  return (
    <HomeLayout {...baseOptions} nav={{ ...baseOptions.nav, enabled: false }}>
      {/* grmlin.org's header, so every Grmlin home page has the same one. */}
      <GrmHomeHeader />
      <main className="flex flex-1 flex-col">
        {/* The hero: a dark band, like grmlin.org. */}
        <div className="mx-auto w-full max-w-(--fd-layout-width) px-4">
          <div className="grm-hero flex flex-col gap-12 px-5 py-12 md:px-10 md:py-16 lg:min-h-[34rem] lg:justify-between">
            <div className="space-y-8">
              <div className="flex flex-wrap items-center gap-5">
                <img
                  src="/mascot.webp"
                  alt=""
                  width={64}
                  height={64}
                  className="size-14 md:size-16"
                />
                <a
                  href="https://grmlin.org"
                  className="flex items-stretch border border-[oklch(0.928_0.008_106.5/0.3)] text-sm"
                >
                  <span className="grm-label flex items-center bg-[oklch(0.723_0.219_149.579)] px-3 text-[oklch(0.16_0.015_160)]">
                    Grmlin.js
                  </span>
                  <span className="flex items-center gap-2 px-3 py-1.5">
                    Part of Grmlin <ArrowRight className="size-3.5 shrink-0" />
                  </span>
                </a>
              </div>
              <h1 className="grm-hero-title max-w-5xl text-balance">
                The UI kit behind Grmlin.
              </h1>
            </div>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-md space-y-5">
                <p className="text-lg text-[oklch(0.928_0.008_106.5/0.78)]">
                  shadcn/ui components on Base UI, with Grmlin&apos;s look: calm greys, one
                  green, hairline edges. Copy them into any React app, own every line.
                </p>
                <InstallCommand />
              </div>
              <div className="flex flex-wrap gap-3">
                <Link to="/docs/components/button" className="grm-button primary">
                  Browse components <ArrowRight className="size-4" />
                </Link>
                <Link to="/docs/get-started/introduction" className="grm-button">
                  How it works
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* The components, floating, on a light field. */}
        <section className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-24 text-center lg:min-h-[760px]">
          <FloatingPreviews className="hidden lg:block" />
          <div className="relative z-10 max-w-md space-y-4">
            <p className="grm-label text-[var(--grm-brand-text)]">Real components</p>
            <p className="text-lg text-fd-muted-foreground">
              Every one is live. Building a SaaS?{" "}
              <a href="https://docs.grmlin.org" className="font-medium text-fd-foreground underline">
                Grmlin.js
              </a>{" "}
              ships with all of it already wired in.
            </p>
          </div>
          <AnimatedGridPattern
            numSquares={30}
            maxOpacity={0.1}
            duration={3}
            className={cn(
              "-z-10 [mask-image:radial-gradient(500px_circle_at_center,white,transparent)]",
              "inset-x-0 inset-y-[-70%] h-[200%] skew-y-12"
            )}
          />
        </section>
      </main>
    </HomeLayout>
  )
}
