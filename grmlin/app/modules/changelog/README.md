# changelog

What changed in your product, at `/changelog`, with an RSS feed at `/changelog/rss.xml`. Each entry
is an MDX file in `content/changelog/` (title, description, date, tags, draft), edited in your IDE
or Studio → Content → Changelog. Every page is prerendered. Docs: docs.grmlin.org/built-in-modules → changelog.

| Path                                  | What                                                     |
| ------------------------------------- | -------------------------------------------------------- |
| `module.ts`                           | the manifest                                             |
| `public/index.tsx`                    | `/changelog`: the 10 newest in full, older ones as links |
| `public/$slug.tsx`                    | `/changelog/<slug>`: one entry                           |
| `components/changelog-entry-item.tsx` | one entry on the timeline                                |
| `changelog-entry-model.ts`            | the entry's shape, `SHOWN_IN_FULL`, `formatDate`         |

The feed is core: `app/routes/seo/seo-rss-feed.ts` (the blog has one too).
