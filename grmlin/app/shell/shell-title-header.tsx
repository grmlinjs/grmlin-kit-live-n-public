// The page's title, for the shell's top bar (Home › Page).
// PageHeader / StudioPage report it; AppShell shows it.
import { createContext, useContext, useEffect, type ReactNode } from "react"

export const ShellTitleContext = createContext<
  ((title: string | null) => void) | null
>(null)

/** Show `title` in the top bar while this page is open. */
export function useShellTitle(title: ReactNode) {
  const set = useContext(ShellTitleContext)
  const text = typeof title === "string" ? title : null
  useEffect(() => {
    if (!set) return
    set(text)
    return () => set(null)
  }, [set, text])
}
