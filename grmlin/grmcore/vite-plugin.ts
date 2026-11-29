// ============================================================
// Grmlin Vite plugins
// ============================================================
//  grmlin:core     (build + dev) virtual modules:
//      virtual:grmlin/public  → publicConfig (browser-safe config + PUBLIC_* env)
//      virtual:grmlin/content → { entries, docsNav } (frontmatter index)
//      virtual:grmlin/search  → { documents } (plain text; loaded on ⌘K)
//    and, in dev, keeps process.env in sync with .env/.env.local and reloads
//    the page when they or grmlin.config.ts change. No dev-server restarts.
//  grmlin:hosts    (dev) <name>.localhost → the module that answers subdomains.
//  grmlin:api      (dev, mode "spa") serves /api/* from the same router the
//      production functions use, through Vite's SSR module graph.
//  grmlin:studio   (dev) the Grmlin Studio API at /__grmlin/api/*, used by the
//      /studio pages. Edits files in your repo; never built or deployed.
// ============================================================

import { existsSync } from "node:fs"
import { join, resolve } from "node:path"

import { createRequest, sendResponse } from "@remix-run/node-fetch-server"
import type { Plugin, ViteDevServer } from "vite"

import { scanContent } from "./content.ts"
import { subdomainFromHost } from "./hosts.ts"
import {
  buildEnvFiles,
  envFiles,
  readEnvFiles,
  syncEnvFiles,
} from "./env-sync.ts"
import { loadGrmlinConfig } from "./load-config.ts"
import { syncModules } from "./modules/generate.ts"
import { publicConfig } from "./public-config.ts"

const VIRTUAL = [
  "virtual:grmlin/public",
  "virtual:grmlin/content",
  "virtual:grmlin/search",
] as const
const resolved = (id: string) => `\0${id}`

function invalidateVirtual(server: ViteDevServer) {
  for (const id of VIRTUAL) {
    for (const env of Object.values(server.environments)) {
      const mod = env.moduleGraph.getModuleById(resolved(id))
      if (mod) env.moduleGraph.invalidateModule(mod)
    }
  }
}

function corePlugin(): Plugin {
  let root = process.cwd()
  let isBuild = false
  let loggedBuildEnv = false

  return {
    name: "grmlin:core",
    // Before React Router reads app/routes.ts: bring the module registries
    // (app/modules/*.generated.ts) in line with app/modules/ and the config.
    async config(userConfig) {
      const at = userConfig.root ?? process.cwd()
      const changed = syncModules(at, await loadGrmlinConfig(at))
      if (changed.length)
        console.log(`[grmlin] modules: updated ${changed.join(", ")}`)
    },
    configResolved(c) {
      root = c.root
      isBuild = c.command === "build"
      if (!isBuild) syncEnvFiles(root)
    },
    resolveId(id) {
      if ((VIRTUAL as readonly string[]).includes(id)) return resolved(id)
    },
    async load(id) {
      if (!id.startsWith("\0virtual:grmlin/")) return
      const config = await loadGrmlinConfig(root)
      if (id === resolved("virtual:grmlin/public")) {
        // Build: .env + .env.production + the real environment (CI/Netlify
        // variables win). Never .env.local: that's your dev setup.
        const env = isBuild
          ? { ...readEnvFiles(root, buildEnvFiles(root)), ...process.env }
          : process.env
        if (isBuild && !loggedBuildEnv) {
          loggedBuildEnv = true
          const used = buildEnvFiles(root)
            .filter((f) => existsSync(f))
            .map((f) => f.slice(root.length + 1))
          console.log(
            `[grmlin] public config from ${[...used, "the environment"].join(" + ")} (never .env.local)`
          )
        }
        return `export const publicConfig = ${JSON.stringify(publicConfig(config, env))};`
      }
      // Drafts show while you write (dev), never in a build.
      const scan = () => scanContent(config, root, { includeDrafts: !isBuild })
      if (id === resolved("virtual:grmlin/content")) {
        const { index } = scan()
        return `export const entries = ${JSON.stringify(index.entries)};\nexport const docsNav = ${JSON.stringify(index.docsNav)};`
      }
      if (id === resolved("virtual:grmlin/search")) {
        return `export const documents = ${JSON.stringify(scan().search)};`
      }
    },
    async configureServer(server) {
      const config = await loadGrmlinConfig(root)
      const contentDirs = Object.values(config.content).map((c) =>
        resolve(root, c.dir)
      )
      const configFile = join(root, "grmlin.config.ts")
      const watched = [...envFiles(root), configFile]
      server.watcher.add([...watched, ...contentDirs])

      let timer: ReturnType<typeof setTimeout> | undefined
      // Debounced, so a Studio action (create a post → open its editor) can
      // finish navigating before the page reloads with the new index.
      const reload = () => {
        invalidateVirtual(server)
        clearTimeout(timer)
        timer = setTimeout(() => server.ws.send({ type: "full-reload" }), 600)
      }
      // A module page/endpoint added or removed, or a manifest/config edited:
      // regenerate the registries. React Router sees routes.generated.ts
      // change and reloads its routes; no server restart.
      const modulesRoot = join(root, "app/modules")
      const resyncModules = async () => {
        try {
          const changed = syncModules(root, await loadGrmlinConfig(root))
          if (changed.length)
            server.config.logger.info(
              `[grmlin] modules: updated ${changed.join(", ")}`
            )
        } catch (error) {
          server.config.logger.error(String((error as Error).message))
        }
      }
      const onModuleFile = (
        file: string,
        kind: "add" | "unlink" | "change"
      ) => {
        if (
          !file.startsWith(modulesRoot + "/") ||
          file.endsWith(".generated.ts")
        )
          return
        if (kind !== "change" || file.endsWith("/module.ts"))
          void resyncModules()
      }
      server.watcher.on("add", (f) => onModuleFile(f, "add"))
      server.watcher.on("unlink", (f) => onModuleFile(f, "unlink"))
      server.watcher.on("change", (f) => onModuleFile(f, "change"))

      const onFile = (file: string) => {
        if (envFiles(root).includes(file)) {
          if (syncEnvFiles(root)) reload()
        } else if (file === configFile) {
          // Module switches live in the config too.
          void resyncModules().then(reload)
        } else if (contentDirs.some((d) => file.startsWith(d))) {
          reload()
        }
      }
      server.watcher.on("add", onFile)
      server.watcher.on("unlink", onFile)
      server.watcher.on("change", (file) => {
        // Editing an .mdx: its page hot-reloads by itself; just refresh the
        // index (titles, dates) for the next load. No reload under the editor.
        if (file.endsWith(".mdx")) return invalidateVirtual(server)
        onFile(file)
      })
    },
  }
}

/** <name>.localhost:5173 → core host routing (browsers resolve *.localhost to you). */
function hostsPlugin(): Plugin {
  return {
    name: "grmlin:hosts",
    apply: "serve",
    configureServer(server) {
      const root = server.config.root
      server.middlewares.use(async (req, res, next) => {
        const config = await loadGrmlinConfig(root)
        if (!subdomainFromHost(req.headers.host, config.domain)) return next()
        try {
          const { serveHost } = (await server.ssrLoadModule(
            "/grmcore/server/hosts.server.ts"
          )) as typeof import("./server/hosts.server")
          const response = await serveHost(createRequest(req, res))
          if (!response) return next()
          await sendResponse(res, response)
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

function apiPlugin(): Plugin {
  return {
    name: "grmlin:api",
    apply: "serve",
    configureServer(server) {
      const root = server.config.root
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api/")) return next()
        // ssr mode: the api resource route handles /api (checked per request,
        // so switching modes in Studio takes effect without a restart).
        if ((await loadGrmlinConfig(root)).mode !== "spa") return next()
        try {
          const { handleApi } = (await server.ssrLoadModule(
            "/grmcore/server/api/router.server.ts"
          )) as typeof import("./server/api/router.server")
          await sendResponse(res, await handleApi(createRequest(req, res)))
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

const LOOPBACK = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"])

/**
 * The request is addressed to this machine by name. Without this, a web page
 * the developer visits could rebind its own domain to 127.0.0.1 (DNS
 * rebinding): the connection is local and the page's origin matches its Host,
 * so only the Host name gives it away.
 */
export function isLocalHost(host: string | undefined) {
  if (!host) return false
  let name: string
  try {
    name = new URL(`http://${host}`).hostname
  } catch {
    return false
  }
  return (
    name === "localhost" ||
    name.endsWith(".localhost") ||
    name === "127.0.0.1" ||
    name === "[::1]"
  )
}

function studioPlugin(): Plugin {
  return {
    name: "grmlin:studio",
    apply: "serve",
    configureServer(server) {
      const root = server.config.root
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/__grmlin/api/")) return next()
        // Studio writes files, so only answer this machine, addressed by its
        // own name (isLocalHost: no DNS rebinding), from this origin, with the
        // custom header (a cross-site page can't set it without CORS).
        const origin = req.headers.origin
        const sameOrigin = !origin || new URL(origin).host === req.headers.host
        if (
          !LOOPBACK.has(req.socket.remoteAddress ?? "") ||
          !isLocalHost(req.headers.host) ||
          !sameOrigin ||
          req.headers["x-grmlin-studio"] !== "1"
        ) {
          res.statusCode = 403
          return res.end("Forbidden")
        }
        try {
          const readBody = () =>
            new Promise<string>((ok) => {
              let data = ""
              req.on("data", (c) => (data += c))
              req.on("end", () => ok(data))
            })
          const sendJson = (value: unknown, status = 200) => {
            res.statusCode = status
            res.setHeader("Content-Type", "application/json")
            res.end(JSON.stringify(value))
          }
          // One-click dev personas need the app's own db/auth modules.
          if (
            req.url.startsWith("/__grmlin/api/dev-login") &&
            req.method === "POST"
          ) {
            const { persona } = JSON.parse((await readBody()) || "{}") as {
              persona?: string
            }
            if (
              persona !== "admin" &&
              persona !== "user" &&
              persona !== "guest"
            )
              return sendJson({ error: "Unknown persona" }, 400)
            const { devLogin } = (await server.ssrLoadModule(
              "/grmcore/server/dev/seed.server.ts"
            )) as typeof import("./server/dev/seed.server")
            try {
              return sendJson(await devLogin(persona))
            } catch (error) {
              // No database yet (a fresh clone): say what to do.
              const message =
                error instanceof Error && error.name === "EnvError"
                  ? error.message
                  : "Dev login failed: see the terminal running bun run dev."
              console.error("[grmlin] dev login failed", error)
              return sendJson({ error: message }, 503)
            }
          }
          // Studio → Cron: list jobs / run one now, with the app's own code.
          if (req.url.startsWith("/__grmlin/api/cron")) {
            const config = await loadGrmlinConfig(root)
            const { jobs } = (await server.ssrLoadModule(
              "/grmcore/server/cron/jobs.server.ts"
            )) as typeof import("./server/cron/jobs.server")
            if (req.method === "GET")
              return sendJson({
                target: config.target,
                mode: config.mode,
                scheduled: config.cron ?? {},
                code: Object.keys(jobs),
              })
            if (req.method === "POST") {
              const { job } = JSON.parse((await readBody()) || "{}") as {
                job?: string
              }
              const { runCronJob } = (await server.ssrLoadModule(
                "/grmcore/server/cron/run.server.ts"
              )) as typeof import("./server/cron/run.server")
              return sendJson(await runCronJob(String(job), "studio"))
            }
          }
          const { handleStudioApi } = await import("./studio/api.ts")
          await sendResponse(
            res,
            await handleStudioApi(createRequest(req, res), {
              root,
              envFile: resolve(root, ".env.local"),
            })
          )
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

export function grmlin(): Plugin[] {
  return [corePlugin(), hostsPlugin(), apiPlugin(), studioPlugin()]
}
