# sites

Public pages on subdomains (`<slug>.<domain>`): link-in-bio, vCard and profile. A space's team
creates and edits them at `/space/<slug>/sites`; visitors get static, JavaScript-free HTML with a strict CSP.

|            |                                                                                                                                                                               |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pages      | `space/index.tsx` (list + create), `space/$id.tsx` (editor with live preview)                                                                                                 |
| API        | `api/space/`: list/create, `check` (slug available?), `$id` (get/update/delete)                                                                                               |
| Subdomains | `server/serve.server.ts`, reached through core's host routing (`grmcore/server/hosts.server.ts`)                                                                                      |
| Table      | `schema.ts` → `site`                                                                                                                                                          |
| Shared     | `site.ts` (content model + defaults), `render.ts` + `components/templates.tsx` (HTML, used by the server and the editor preview), `vcard.ts`, `client.ts` (browser API calls) |

Slugs follow core's subdomain rules (`grmcore/hosts.ts`): 3–32 characters, not reserved.
Switch the module off with `modules: { sites: false }` in `grmlin.config.ts`.
