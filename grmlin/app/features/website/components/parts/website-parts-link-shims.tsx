// ============================================================
// Block primitives: Link, Image, usePathname
// ============================================================
// Website blocks use these instead of reaching into the router directly, so a
// block can be copied between Grmlin projects (and onto ui.grmlin.org) as is.
//  - Link: internal paths use React Router; external, hash and mailto/tel use <a>.
//    Links to other sites (http/https) open in a new tab. `reloadDocument`:
//    a path on this domain that another site serves (PROXY_PATHS) loads as a
//    whole page, since this app's router doesn't know it.
//  - Image: a plain <img>; `fill` makes it cover its positioned parent.
// ============================================================

import type { ComponentProps } from "react"
import { Link as RouterLink, useLocation } from "react-router"

import { cn } from "~ui/lib/utils"

type LinkProps = Omit<ComponentProps<"a">, "href"> & {
  href: string
  reloadDocument?: boolean
}

export function Link({ href, reloadDocument, ...props }: LinkProps) {
  const external = /^(https?:|mailto:|tel:|#)/.test(href)
  if (reloadDocument && !external) return <a href={href} {...props} />
  if (external) {
    return <a href={href} {...newTabProps(href)} {...props} />
  }
  return <RouterLink to={href} {...props} />
}

/**
 * A link to another site opens in a new tab, so your page stays open behind
 * it. `noopener` stops the other site reaching back into this tab.
 */
export function newTabProps(href: string) {
  return /^https?:/.test(href)
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {}
}

type ImageProps = Omit<ComponentProps<"img">, "width" | "height"> & {
  src: string
  alt: string
  width?: number
  height?: number
  /** Cover the nearest positioned parent (like next/image `fill`). */
  fill?: boolean
  /** Load eagerly (above the fold). */
  priority?: boolean
}

export function Image({ fill, priority, className, ...props }: ImageProps) {
  return (
    <img
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={cn(fill && "absolute inset-0 size-full", className)}
      {...props}
    />
  )
}

export function usePathname() {
  return useLocation().pathname
}
