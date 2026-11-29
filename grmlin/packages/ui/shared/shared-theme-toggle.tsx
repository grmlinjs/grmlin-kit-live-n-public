// ============================================================
// Light / dark theme: a local choice, no flash, no system setting
// ============================================================
// The choice lives in this browser's localStorage only (never the server or
// the account). Light until someone switches. The OS preference is ignored.
//   <ThemeScript />  in root.tsx <head>: applies the saved choice before paint
//   useTheme()       current theme + setter, kept in sync across components/tabs
//   <ThemeToggle />  icon button (website navbar, docs header)
//   The app/Studio sidebar has a switch row: <SidebarThemeSwitch />
// ============================================================

import { MoonIcon, SunIcon } from "lucide-react"
import { useSyncExternalStore } from "react"

import { Button } from "~ui/primitives/button"

export type Theme = "light" | "dark"

const STORAGE_KEY = "grmlin-theme"
const EVENT = "grmlin-theme"

const script = `(function(){try{var d=localStorage.getItem("${STORAGE_KEY}")==="dark";document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light"}catch(e){}})()`

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />
}

export function setTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle("dark", theme === "dark")
  root.style.colorScheme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // storage unavailable (private mode): theme still applies for this page
  }
  window.dispatchEvent(new Event(EVENT))
}

export const toggleTheme = () =>
  setTheme(
    document.documentElement.classList.contains("dark") ? "light" : "dark"
  )

function subscribe(onChange: () => void) {
  // Another tab changed it: apply here too.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return
    const dark = e.newValue === "dark"
    document.documentElement.classList.toggle("dark", dark)
    document.documentElement.style.colorScheme = dark ? "dark" : "light"
    onChange()
  }
  window.addEventListener(EVENT, onChange)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener("storage", onStorage)
  }
}

const read = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light"

/** The current theme. Prerendered HTML assumes light; it corrects on hydrate. */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as Theme)
  return { theme, setTheme, toggleTheme }
}

export function ThemeToggle() {
  return (
    <Button
      variant="outline"
      size="icon"
      className="relative size-9"
      onClick={toggleTheme}
    >
      <SunIcon className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
      <MoonIcon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
