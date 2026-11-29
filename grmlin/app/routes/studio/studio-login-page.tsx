import { useSearchParams } from "react-router"

import { SharedBrandLogo } from "~/shared/shared-brand-logo"
import { SharedLoading } from "~ui/shared/shared-loading"
import { signIn } from "~/features/auth/auth-actions"
import { getSession } from "~/features/auth/auth-client"
import { DevLogin } from "~/features/auth/components/auth-dev-login-panel"
import { LoginForm } from "~/features/auth/components/auth-login-form"
import { isPlatformAdmin } from "~/features/auth/auth-guards"

import type { Route } from "./+types/studio-login-page"
import { redirect } from "react-router"

export const meta = () => [
  { title: "Grmlin Studio · Sign in" },
  { name: "robots", content: "noindex" },
]

// The SaaS owner's login. Only accounts with the platform "admin" role
// (ADMIN_EMAILS, or set in Studio → Users) get past the Studio layout.
export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const session = await getSession()
  if (
    isPlatformAdmin(session) &&
    !new URL(request.url).searchParams.has("denied")
  )
    throw redirect("/studio")
  return { signedInAs: session?.user.email ?? null }
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  return signIn(await request.formData())
}

export function HydrateFallback() {
  return <SharedLoading fullPage />
}

export default function StudioLogin({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const [search] = useSearchParams()
  const denied = search.has("denied") && loaderData.signedInAs
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-neutral-950 p-6 text-white">
      <div className="flex flex-col items-center gap-2 text-center">
        {/* A dark page: the light-on-dark wordmark. */}
        <div className="dark flex items-center gap-2">
          <SharedBrandLogo size="lg" />
          <span className="text-2xl font-medium text-neutral-400">Studio</span>
        </div>
        <div className="text-sm text-neutral-400">
          Manage your SaaS: users, tenants and the codebase.
        </div>
      </div>
      <div className="w-full max-w-sm rounded-2xl bg-background p-6 text-foreground">
        <LoginForm
          result={
            actionData ??
            (denied
              ? {
                  error: `${loaderData.signedInAs} isn't a Studio admin. Add it to ADMIN_EMAILS, or sign in with an admin account.`,
                }
              : undefined)
          }
          providers={[]}
          redirectTo={search.get("redirectTo") ?? "/studio"}
          signupEnabled={false}
        />
        <DevLogin personas={["admin"]} redirectTo="/studio" />
      </div>
    </div>
  )
}
