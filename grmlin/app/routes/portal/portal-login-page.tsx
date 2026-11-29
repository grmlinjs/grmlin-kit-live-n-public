import { useSearchParams } from "react-router"

import { SharedLoading } from "~ui/shared/shared-loading"
import { publicConfig } from "~/config/public"
import { signIn } from "~/features/auth/auth-actions"
import { DevLogin } from "~/features/auth/components/auth-dev-login-panel"
import { LoginForm } from "~/features/auth/components/auth-login-form"
import { getSession } from "~/features/auth/auth-client"
import { api } from "~/lib/api"

import type { Route } from "./+types/portal-login-page"

type PublicWorkspace = { name: string; slug: string; logo: string | null }

export const meta = ({ loaderData }: Route.MetaArgs) => [
  { title: `${loaderData?.workspace?.name ?? "Client"} portal · Sign in` },
  { name: "robots", content: "noindex" },
]

// A space-branded login for its guests.
export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const workspace = await api<PublicWorkspace>(
    `/api/public/workspace/${encodeURIComponent(params.slug)}`
  ).catch(() => null)
  return { workspace, signedIn: Boolean(await getSession()) }
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  return signIn(await request.formData())
}

export function HydrateFallback() {
  return <SharedLoading fullPage />
}

export default function PortalLogin({
  loaderData,
  actionData,
  params,
}: Route.ComponentProps) {
  const [search] = useSearchParams()
  const { workspace } = loaderData
  if (!workspace) {
    return (
      <div className="flex min-h-svh items-center justify-center p-6 text-center">
        <p className="text-muted-foreground">This portal doesn't exist.</p>
      </div>
    )
  }
  const denied = search.has("denied")
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted/40 p-6">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-lg font-semibold text-primary-foreground">
          {workspace.name[0]?.toUpperCase()}
        </span>
        <div className="leading-tight">
          <div className="font-semibold">{workspace.name}</div>
          <div className="text-xs text-muted-foreground">Client portal</div>
        </div>
      </div>
      <div className="w-full max-w-sm rounded-lg bg-card p-6 shadow-lg">
        <LoginForm
          result={
            actionData ??
            (denied
              ? {
                  error: `This account doesn't have access to ${workspace.name}'s portal.`,
                }
              : undefined)
          }
          providers={publicConfig.auth.providers}
          redirectTo={search.get("redirectTo") ?? `/portal/${params.slug}`}
          signupEnabled={false}
        />
        <DevLogin personas={["guest"]} redirectTo={`/portal/${params.slug}`} />
      </div>
      <p className="text-xs text-muted-foreground">
        Powered by {publicConfig.name}
      </p>
    </div>
  )
}
