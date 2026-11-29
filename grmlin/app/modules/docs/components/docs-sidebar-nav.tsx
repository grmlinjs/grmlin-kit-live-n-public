import { NavLink } from "react-router"

import { docsNav } from "~/features/content/content-entries"
import { contentIcons } from "~/features/content/content-icons"
import { cn } from "~ui/lib/utils"

/** The docs tree: one group per folder in content/docs (titles from _meta.yml). */
/**
 * `inDialog`: links replace the dialog's history entry, so Back goes to the
 * previous page (the dialog closes itself when the route changes).
 */
export function DocsSidebar({ inDialog }: { inDialog?: boolean }) {
  return (
    <nav aria-label="Documentation" className="flex flex-col gap-6 text-sm">
      {docsNav.map((section) => {
        const SectionIcon = section.icon
          ? contentIcons[section.icon]
          : undefined
        return (
          <div key={section.title || "root"} className="flex flex-col gap-1">
            {section.title && (
              <p className="mb-1 flex items-center gap-2 px-2 font-medium text-foreground">
                {SectionIcon && (
                  <SectionIcon className="size-4 text-muted-foreground" />
                )}
                {section.title}
              </p>
            )}
            {section.items.map((item) => (
              <NavLink
                key={item.url}
                to={item.url}
                end
                replace={inDialog}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-2 py-1.5 transition-colors",
                    isActive
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )
                }
              >
                {item.title}
              </NavLink>
            ))}
          </div>
        )
      })}
    </nav>
  )
}
