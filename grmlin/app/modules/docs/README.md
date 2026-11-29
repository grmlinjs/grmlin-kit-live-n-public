# docs-: in-app docs

Docs for **your** product's customers, at `/docs` on your website: getting started, guides, FAQ.
Pages are MDX files in `content/docs/`, prerendered to static HTML, with a sidebar, search (⌘K),
a table of contents and previous/next links. Keep it if your customers need docs or onboarding;
remove it if not (see the end of this page).

(Grmlin's own developer docs are at https://docs.grmlin.org, not here.)

## The layout

Everything that belongs to the docs feature is named `docs`, so it's easy to see and easy to remove:

```
content/docs/                       the pages (yours to write)
├─ index.mdx                        /docs
├─ 1.getting-started/               a sidebar section; the number sets the order
│  ├─ _meta.yml                     the section's title and icon
│  ├─ 1.quick-start.mdx             /docs/getting-started/quick-start
│  └─ 2.first-project.mdx
└─ 2.help/
   └─ 1.faq.mdx                     /docs/help/faq

app/modules/docs/                   the code
├─ module.ts                        the module's manifest
├─ public/_layout.tsx               the docs frame: header, sidebar, page
├─ public/index.tsx                 /docs (renders content/docs/index.mdx)
├─ public/$.tsx                     every other page
└─ components/docs-*.tsx            docs-header, docs-sidebar, docs-toc, docs-pager
```

Shared with the blog (so they stay when docs is removed): the MDX components
(`app/features/content/components/content-mdx-parts.tsx`) and the site search
(`app/shared/shared-site-search-dialog.tsx`).

## Add a page

1. Make a file in a section folder, e.g. `content/docs/1.getting-started/3.invite-your-team.mdx`.
   The number orders it in the sidebar; it's left out of the address.
2. Start it with a title and a one-line description:
   ```mdx
   ---
   title: Invite your team
   description: Add people to your space and choose what they can do.
   ---
   ```
3. Write in markdown. These components work in any page:
   `<Callout type="tip">` (also `warning`, `danger`), `<Steps>` with `###` headings,
   `<Tabs items={["A", "B"]}><Tab>…</Tab><Tab>…</Tab></Tabs>`, `<Cards>` / `<Card>`,
   `<Badge>`, `<Kbd>`. Icons for cards and sections: `app/features/content/content-icons.ts`.
4. A new section is a new numbered folder with a `_meta.yml` (`title`, `icon`, `order`).

Studio → Content lists the pages too. The dev server shows changes as you save.

## Remove it

Gentlest first:

1. **Switch it off:** `grmlin.config.ts → modules.docs: false`. The pages disappear; the files stay.
2. **Scrap it:** `bun run grm:scrap docs` moves `app/modules/docs/` and `content/docs/` into
   `scrapyard/docs/`, switches it off and checks the app still builds. `bun run grm:restore docs`
   puts it back.
3. **Delete it:** when you're sure, delete `scrapyard/docs/`.

`content.docs.route` in `grmlin.config.ts` must stay `/docs` (the build checks).
