import { auth } from "~grmcore/server/auth/auth.server"

/** Better Auth: sign-in/up, sessions, OAuth callbacks, email links. */
export const authHandler = (request: Request) => auth().handler(request)
