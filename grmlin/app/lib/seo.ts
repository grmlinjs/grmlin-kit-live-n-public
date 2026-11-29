// ============================================================
// SEO helpers for route `meta` exports
// ============================================================
//   export const meta = () => seo({ title: "Pricing", description: "…", path: "/pricing" })
//   export const meta = () => [...seo({…}), jsonLd(organization())]
// Produces title, description, canonical, Open Graph and Twitter tags.
// ============================================================

import type { MetaDescriptor } from "react-router"

import { publicConfig } from "~/config/public"
import { withTrailingSlash } from "~/lib/seo-url"

export { withTrailingSlash }
import { siteConfig } from "~/config/site"

type SeoInput = {
  /** Page title. The site name is appended ("Pricing · Grmlin"). */
  title?: string
  description?: string
  /** Path for the canonical URL, e.g. "/pricing". */
  path?: string
  /** Absolute or site-relative image for social cards (1200×630). */
  image?: string
  type?: "website" | "article"
  noindex?: boolean
}

const absolute = (url: string) =>
  url.startsWith("http")
    ? url
    : `${publicConfig.siteUrl}${url.startsWith("/") ? "" : "/"}${url}`

/** The full address of a page on this site, for canonical tags, the sitemap and structured data. */
export const pageUrl = (path: string) => (path.startsWith("http") ? path : absolute(withTrailingSlash(path)))

export function seo({
  title,
  description = siteConfig.description,
  path,
  image = "/og-image.png",
  type = "website",
  noindex,
}: SeoInput = {}): MetaDescriptor[] {
  const fullTitle = title
    ? `${title} · ${publicConfig.name}`
    : publicConfig.name
  const tags: MetaDescriptor[] = [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:site_name", content: publicConfig.name },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: type },
    { property: "og:image", content: absolute(image) },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: absolute(image) },
  ]
  if (path !== undefined) {
    const url = pageUrl(path)
    tags.push(
      { tagName: "link", rel: "canonical", href: url },
      { property: "og:url", content: url }
    )
  }
  if (noindex) tags.push({ name: "robots", content: "noindex" })
  return tags
}

/** Structured data (<script type="application/ld+json">) as a meta descriptor. */
export function jsonLd(data: Record<string, unknown>): MetaDescriptor {
  return { "script:ld+json": { "@context": "https://schema.org", ...data } }
}

export const organization = () => ({
  "@type": "Organization",
  name: publicConfig.name,
  url: publicConfig.siteUrl,
  logo: absolute(siteConfig.logo.icon),
  email: siteConfig.email,
  sameAs: Object.values(siteConfig.social).filter(Boolean),
})

export const article = (a: {
  title: string
  description?: string
  path: string
  date: string
  image?: string
}) => ({
  "@type": "Article",
  headline: a.title,
  description: a.description,
  datePublished: a.date,
  url: pageUrl(a.path),
  image: a.image ? absolute(a.image) : undefined,
  publisher: { "@type": "Organization", name: publicConfig.name },
})

export const faqPage = (items: { question: string; answer: string }[]) => ({
  "@type": "FAQPage",
  mainEntity: items.map((i) => ({
    "@type": "Question",
    name: i.question,
    acceptedAnswer: { "@type": "Answer", text: i.answer },
  })),
})

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: pageUrl(item.path),
  })),
})
