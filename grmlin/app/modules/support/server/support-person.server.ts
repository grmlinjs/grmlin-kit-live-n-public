// Who's writing, from a session (or an API key, which has no email to answer).
import type { AuthSession } from "~grmcore/server/auth/auth.server"

export const personOf = (session: AuthSession) => ({
  id: session.user.id,
  name: session.user.name || session.user.email,
  email: session.user.email.includes("@") ? session.user.email : "",
})
