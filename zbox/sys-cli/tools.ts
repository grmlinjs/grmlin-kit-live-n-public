// ============================================================
// zbox tools: open-source projects a one-person business can use
// ============================================================
// Each tool has a folder somewhere under zbox/sys-*/ with a tool.json, a
// README.md (what it is, why) and an AGENTS.md (how to run it and put it on a
// server, written for you or your AI). zbox/zbox-map.md lists them all.
//
// `pull` clones a tool into its own folder at the workspace root (beside
// grmlin/), with its own git, and adds it to the workspace .gitignore. Grmlin
// never connects to it in code: it runs independently, as its project intends.
//
// Workspace only (not part of Grmlin): run from the workspace root.
//   bun run grm:tools              every tool, and which ones are pulled
//   bun run grm:tool pull <name>   clone it (or update it if it's there)
//   bun run grm:tool info <name>
// ============================================================

import { spawnSync } from "node:child_process"
import {
  appendFileSync,
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
} from "node:fs"
import { join, relative } from "node:path"

/** The workspace: grmlin/, zbox/ and the pulled tools sit side by side. */
const workspace = join(import.meta.dirname, "..", "..")
const zbox = join(workspace, "zbox")

const bold = (s: string) => `\x1b[1m${s}\x1b[0m`
const dim = (s: string) => `\x1b[2m${s}\x1b[0m`
const ok = (s: string) => console.log(`  \x1b[32m✓\x1b[0m ${s}`)
const note = (s: string) => console.log(`  \x1b[33m•\x1b[0m ${s}`)
const die = (s: string): never => {
  console.error(`✗ ${s}`)
  process.exit(1)
}

export type Tool = {
  name: string
  title: string
  summary: string
  license?: string
  homepage?: string
  /** Git URL to clone; null when it's your own project with no public repo yet. */
  repo: string | null
  /** Folder name at the workspace root. Defaults to `name`. */
  folder?: string
}

type Found = Tool & { guide: string; area: string; folder: string }

function findTools(dir = zbox, out: Found[] = []): Found[] {
  if (!existsSync(dir)) return out
  const file = join(dir, "tool.json")
  if (existsSync(file)) {
    const t = JSON.parse(readFileSync(file, "utf8")) as Tool
    out.push({
      ...t,
      folder: t.folder ?? t.name,
      guide: relative(workspace, dir),
      area: relative(zbox, dir).split("/")[0] ?? "",
    })
    return out
  }
  for (const entry of readdirSync(dir)) {
    if (entry.startsWith(".") || entry === "node_modules") continue
    if (dir === zbox && !entry.startsWith("sys-")) continue
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) findTools(path, out)
  }
  return out
}

function find(name: string | undefined): Found {
  if (!name) die("Which tool? See bun run grm:tools")
  const tool = findTools().find((t) => t.name === name)
  return tool ?? die(`No tool "${name}". See bun run grm:tools`)
}

const pulled = (t: Found) => existsSync(join(workspace, t.folder))

function listTools() {
  const tools = findTools()
  const areas = [...new Set(tools.map((t) => t.area))].sort()
  console.log(bold("\nTools") + dim("  (zbox/zbox-map.md has the full list)"))
  for (const area of areas) {
    console.log(`\n${dim(area)}`)
    for (const t of tools.filter((x) => x.area === area)) {
      const mark = pulled(t) ? "\x1b[32m●\x1b[0m" : dim("○")
      const lic = t.license ? dim(` ${t.license}`) : ""
      console.log(`  ${mark} ${t.name.padEnd(12)} ${t.summary}${lic}`)
    }
  }
  console.log(
    dim("\n● pulled (beside grmlin/)   bun run grm:tool pull <name>\n")
  )
}

function info(t: Found) {
  console.log(`\n${bold(t.title)}  ${dim(t.license ?? "")}\n${t.summary}`)
  if (t.homepage) console.log(dim(t.homepage))
  console.log(`\nGuide:  ${t.guide}/README.md, ${t.guide}/AGENTS.md`)
  console.log(
    `Folder: ${t.folder}/ ${pulled(t) ? "(pulled)" : dim("(not pulled)")}\n`
  )
}

/** Keep the tool's folder out of Grmlin's repo: it has its own git. */
function ignore(folder: string) {
  const file = join(workspace, ".gitignore")
  const line = `/${folder}/`
  const current = existsSync(file) ? readFileSync(file, "utf8") : ""
  if (current.split("\n").includes(line)) return
  appendFileSync(file, `${current.endsWith("\n") ? "" : "\n"}${line}\n`)
  ok(`Added ${line} to .gitignore (it's its own project)`)
}

function git(args: string[], cwd = workspace) {
  const r = spawnSync("git", args, { cwd, stdio: "inherit" })
  if (r.status !== 0) die(`git ${args.join(" ")} failed`)
}

function pull(t: Found) {
  const dir = join(workspace, t.folder)
  ignore(t.folder)
  if (existsSync(join(dir, ".git"))) {
    git(["pull", "--ff-only"], dir)
    ok(`${t.folder}/ updated`)
  } else if (existsSync(dir)) {
    note(
      `${t.folder}/ is here but isn't a git clone. To track its updates, move it aside and pull again.`
    )
  } else if (!t.repo) {
    die(
      `${t.title} has no public repo yet. Put your copy in ${t.folder}/, then git init it and push it to its own repo.`
    )
  } else {
    git(["clone", t.repo, t.folder])
    ok(`${t.folder}/ cloned from ${t.repo}`)
  }
  console.log(
    `\nNext: read ${t.guide}/AGENTS.md, or ask your AI to: "follow ${t.guide}/AGENTS.md"\n`
  )
}

function toolCommand(args: string[]) {
  const [sub, name] = args
  switch (sub) {
    case "pull":
      return pull(find(name))
    case "info":
      return info(find(name))
    case undefined:
    case "list":
      return listTools()
    default:
      // `grm:tool umami` is info.
      return info(find(sub))
  }
}

// bun zbox/sys-cli/tools.ts <list|pull|info> [name]
toolCommand(process.argv.slice(2))
