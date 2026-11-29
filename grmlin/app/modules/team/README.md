# team

The people in a space, at `/space/<slug>/team`.

- **Team:** invite people with any team role from `grmlin.config.ts → roles`, change roles,
  remove people.
- **Guests:** outside people (the first role with `portal: true`). They only see
  `/portal/<slug>`.
- **Ownership:** owners can make someone else an owner, step down, or transfer ownership in one
  go (make them owner, then become an admin). A space always keeps at least one owner: Better Auth
  refuses to remove or demote the last one.

Everything goes through Better Auth's organization endpoints, which check the same roles
(`grmcore/server/spaces/roles.server.ts` turns the config into Better Auth access control). The page only
decides what to show.

| Permission      | Lets you                                              |
| --------------- | ----------------------------------------------------- |
| `member:invite` | see this page, invite people, cancel invitations      |
| `member:update` | change someone's role (owners only for making owners) |
| `member:remove` | remove someone                                        |
