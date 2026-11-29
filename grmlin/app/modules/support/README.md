# support

Tickets between a space and you, the SaaS owner. The first module built from scratch on the
module system, so it doubles as the example to copy.

| Where                        | What                                                               |
| ---------------------------- | ------------------------------------------------------------------ |
| `/space/<slug>/support`      | the space's tickets; **New ticket** (roles with `ticket:create`)   |
| `/space/<slug>/support/<id>` | the conversation; reply (reopens it), close, reopen                |
| Studio → Support             | every space's tickets: **Needs you** (open), Waiting, Closed       |
| Studio → Support → a ticket  | reply and set what happens next, change status, **Log in as them** |
| Studio overview              | an **Open tickets** tile (`studioStats`)                           |

- **Statuses:** `open` needs you, `waiting` is on the customer (the default after your reply),
  `closed` is done. A reply from the space always reopens.
- **Email:** new tickets and replies go to `SUPPORT_EMAIL` (or `ADMIN_EMAILS`); your replies go
  to whoever opened the ticket. No Resend key in dev: they print in the terminal.
- **Who:** the whole team reads the space's tickets; `ticket:create` (members and admins by
  default, in `grmlin.config.ts → roles`) opens and replies. Guests don't see them.
- **Files:** `schema.ts` (tables), `ticket.ts` (shared types and validation),
  `server/tickets.server.ts` (all the logic), thin endpoints in `api/space/` and `api/studio/`,
  pages in `space/` and `studio/`, `components/` for the conversation, `server/demo.server.ts`
  for `bun run grm:db:seed`.
- Off: `support: false` in `grmlin.config.ts → modules` (or Studio → Modules).
