import { Link, Outlet } from "react-router"

import doodles from "~/assets/bg-global-light.png"
import { SharedLoading } from "~ui/shared/shared-loading"
import { SharedBrandLogo } from "~/shared/shared-brand-logo"

export function HydrateFallback() {
  return <SharedLoading fullPage />
}

export default function AuthLayout() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 pt-safe md:p-10">
        <div className="flex justify-center md:justify-start">
          <Link to="/" aria-label="Home">
            <SharedBrandLogo variant="full" />
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <Outlet />
          </div>
        </div>
      </div>
      <div
        aria-hidden
        className="relative hidden bg-neutral-900 bg-cover bg-center lg:block"
        style={{ backgroundImage: `url(${doodles})` }}
      />
    </div>
  )
}
