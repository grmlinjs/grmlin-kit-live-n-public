// Turn a site into a complete, JS-free HTML document. Used by the server
// (published pages) and the editor (preview iframe).
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { SiteTemplate, siteCss } from "./components/sites-template-preview"
import type { SiteContent, SiteDesign, SiteType } from "./sites-site-model"

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export function renderSiteHtml(input: {
  type: SiteType
  content: SiteContent
  design: SiteDesign
  /** Canonical URL of the published page. */
  url: string
  qrSvg?: string
  poweredBy?: { name: string; url: string }
}) {
  const { content, design } = input
  const body = renderToStaticMarkup(
    createElement(SiteTemplate, {
      type: input.type,
      content,
      qrSvg: input.qrSvg,
      poweredBy: input.poweredBy,
    })
  )
  const description =
    content.headline || content.bio.slice(0, 160) || content.name
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(content.name)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(input.url)}">
<meta property="og:title" content="${esc(content.name)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(input.url)}">
${content.avatar ? `<meta property="og:image" content="${esc(content.avatar)}">` : ""}
<meta name="theme-color" content="${design.accent}">
<style>${siteCss(design)}</style>
</head>
<body>${body}</body>
</html>`
}
