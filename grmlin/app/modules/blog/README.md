# blog

Posts from `content/blog/*.mdx` at `/blog` and `/blog/<slug>`, prerendered to static HTML and
wrapped in the website's frame (`public/_layout.tsx` → `WebsiteFrame`).

- Write a post: add an MDX file to `content/blog` (fields in `grmlin.config.ts → content.blog`,
  checked at build). `draft: true` hides it.
- The list is `public/index.tsx` with `components/blogs.tsx`; a post is `public/$slug.tsx` with
  `components/blog-layout.tsx`.
- Content loading, MDX and prerendering are core (`grmcore/content.ts`, `app/features/content`).
  `content.blog.route` must stay `/blog` (the build checks).
- Off: `blog: false` in `grmlin.config.ts → modules` (or Studio → Modules).
