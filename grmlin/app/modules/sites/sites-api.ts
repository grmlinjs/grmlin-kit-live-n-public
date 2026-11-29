import type {
  SiteContent,
  SiteDesign,
  SiteRecord,
  SiteSummary,
  SiteType,
} from "./sites-site-model"
import { api, send } from "~/lib/api"
import { spaceApi } from "~grmcore/modules/areas"

/** The sites API of one space: sitesApi(slug).list(), .get(id), … */
export function sitesApi(space: string) {
  const url = (...path: string[]) => spaceApi(space, "sites", ...path)
  return {
    list: () => api<SiteSummary[]>(url()),
    get: (id: string) => api<SiteRecord>(url(id)),
    create: (input: { slug: string; type: SiteType; name: string }) =>
      api<SiteRecord>(url(), send("POST", input)),
    update: (
      id: string,
      patch: { content?: SiteContent; design?: SiteDesign; published?: boolean }
    ) => api<SiteRecord>(url(id), send("PUT", patch)),
    remove: (id: string) => api<{ ok: true }>(url(id), { method: "DELETE" }),
    checkSlug: (slug: string) =>
      api<{ ok: boolean; problem: string | null }>(
        `${url("check")}?slug=${encodeURIComponent(slug)}`
      ),
  }
}

/** Public URL of a site: <slug>.<domain>, or <slug>.localhost:<port> in development. */
export function siteUrl(slug: string, domain: string) {
  if (
    typeof window !== "undefined" &&
    /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)
  ) {
    return `http://${slug}.localhost:${window.location.port}/`
  }
  return `https://${slug}.${domain}/`
}
