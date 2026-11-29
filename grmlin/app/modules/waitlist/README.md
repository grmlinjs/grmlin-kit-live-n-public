# waitlist

Before launch: people join at `/waitlist`, confirm by email, and you email them once when you open.
**Pre-launch mode** is this module on plus `modules.auth.signup: false` in `grmlin.config.ts`: the
website's "Get started" buttons then point here. Docs: docs.grmlin.org/built-in-modules → waitlist.

| Path               | What                                                                    |
| ------------------ | ----------------------------------------------------------------------- |
| `module.ts`        | the manifest (a Studio page, no space pages)                            |
| `schema.ts`        | `waitlist_entry`: email, token, source, confirmed, emailed "we're open" |
| `public/`          | `/waitlist`, `/waitlist/confirm`, `/waitlist/leave`                     |
| `api/public/`      | join, confirm, leave (`/api/public/waitlist/…`)                         |
| `api/studio/`      | the list, remove, CSV download, "we're open" emails                     |
| `studio/index.tsx` | Studio → Waitlist                                                       |
| `server/`          | the table logic, the two emails, privacy hooks, Studio tile             |
