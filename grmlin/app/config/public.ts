// Browser-safe config (name, enabled modules, OAuth providers that have keys,
// PUBLIC_* tool ids). Built by the Grmlin Vite plugin from grmlin.config.ts +
// env; never contains secrets.
import { publicConfig } from "virtual:grmlin/public"

export { publicConfig }

// Where "Get started" goes on the website and the login page:
//   sign-ups open                → /signup
//   closed, with the waitlist on → /waitlist (pre-launch mode)
//   no app at all                → /contact
export type StartLink = {
  href: string
  kind: "signup" | "waitlist" | "contact"
}

export function startLink(): StartLink {
  if (publicConfig.modules.app && publicConfig.auth.signup)
    return { href: "/signup", kind: "signup" }
  if (publicConfig.modules.app && publicConfig.modules.waitlist)
    return { href: "/waitlist", kind: "waitlist" }
  return { href: "/contact", kind: "contact" }
}
