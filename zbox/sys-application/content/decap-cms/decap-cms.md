# Decap CMS: git-based content editing

Source: https://decapcms.org/docs/architecture/ (+ configuration, backends, local proxy).
Reviewed 2026-11-22.

## How it works

- A static React SPA at `/admin`. Editors log in, edit, and Decap **commits files to the git repo**.
  The site rebuilds and the prerendered pages update. There's no database and no server of its own.
- Files: `public/admin/index.html` (loads the Decap script) and `public/admin/config.yml`
  (collections, fields, media folders).

## ⚠️ Blocker for our current blog format

Grmlin's posts are `.mdx` files with `export const meta = { … }`. Decap **cannot parse JS
metadata**. Opening such a file shows empty fields, and saving **replaces the whole file**.

Options:
1. **Switch posts to YAML frontmatter** (`---` … `---`) + MDX body, with `format: yaml-frontmatter`
   in Decap. Add `remark-frontmatter` + `remark-mdx-frontmatter` to the MDX pipeline so the app
   still gets `meta`. **(Recommended.)**
2. Keep MDX and put metadata in a sidecar `.yml` per post. Clunkier for editors.

Also: Decap's editor is Markdown. Custom JSX components (like `<CodeWindow>`) need a custom
widget or editor component, or editors must leave them alone.

## Backends (we're not on Netlify Identity)

- `github` backend + **our own OAuth proxy** (`/auth` and `/callback`). Cloudflare Worker template:
  https://github.com/sterlingwes/decap-proxy. Every editor needs push access to the repo.
- `git-gateway` without Netlify needs its own gateway and identity service. Too heavy.
- Decap Turbo: a hosted, paid auth proxy.

## Local editing

```yaml
local_backend: true    # beta
```
```bash
npx decap-server       # port 8081, no auth. Localhost only
```

## Notes

- It commits straight to the branch unless `publish_mode: editorial_workflow` is set (drafts become PRs).
- `media_folder: "public/images/uploads"`, `public_folder: "/images/uploads"`.
- Search loads all entries and can hit GitHub rate limits (`search: false`).

## Grmlin plan

Optional "content" module: `public/admin/*`, a frontmatter-based blog, and a small OAuth route
we host ourselves (`/api/cms/auth`, `/api/cms/callback`), so there's no separate Worker.
