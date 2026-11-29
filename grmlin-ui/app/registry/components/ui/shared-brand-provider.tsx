// The product's logo for UI-kit components that show it (the fullscreen
// dialog's header). The kit doesn't know your brand: the app passes it once.
//   <UiBrand logo={<SharedBrandLogo variant="full" className="h-6" />}>…</UiBrand>
import { createContext, useContext, type ReactNode } from "react"

const BrandContext = createContext<ReactNode>(null)

export function UiBrand({
  logo,
  children,
}: {
  logo: ReactNode
  children: ReactNode
}) {
  return <BrandContext.Provider value={logo}>{children}</BrandContext.Provider>
}

/** The logo the app passed to <UiBrand>, or nothing. */
export const useUiBrand = () => useContext(BrandContext)
