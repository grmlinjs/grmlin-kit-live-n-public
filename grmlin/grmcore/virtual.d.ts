// Ambient types for the virtual modules served by grmcore/vite-plugin.ts.
declare module "virtual:grmlin/content" {
  export const entries: import("./content").ContentEntry[]
  export const docsNav: import("./content").DocsNavSection[]
}

declare module "virtual:grmlin/search" {
  export const documents: import("./content").SearchDocument[]
}

declare module "virtual:grmlin/public" {
  export const publicConfig: import("./public-config").GrmlinPublicConfig
}
