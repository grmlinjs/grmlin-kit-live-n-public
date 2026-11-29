import { siteConfig } from "~/config/site"
import { cn } from "~ui/lib/utils"

// Your brand, from the files in public/ (paths in app/config/site.ts → logo):
//
//   variant="full" — the wordmark: logo-light.png on light backgrounds,
//                    logo-dark.png in dark mode (auth screens, dialog headers,
//                    the website)
//   variant="icon" — the square mark, logo.svg (icon rail, tight spots)
//
// Replace those files to rebrand; nothing here needs to change.

const wordmarkHeights = {
  sm: "h-5",
  md: "h-7",
  lg: "h-9",
  xl: "h-11",
} as const

const iconSizes = {
  sm: "size-6",
  md: "size-8",
  lg: "size-10",
  xl: "size-12",
} as const

export function SharedBrandLogo({
  variant = "full",
  size = "md",
  className,
}: {
  variant?: "full" | "icon"
  size?: keyof typeof wordmarkHeights
  className?: string
}) {
  const { logo, name } = siteConfig
  if (variant === "icon")
    return (
      <img
        src={logo.icon}
        alt={name}
        className={cn("shrink-0 object-contain", iconSizes[size], className)}
      />
    )
  const img = cn("w-auto object-contain", wordmarkHeights[size])
  return (
    <span className={cn("inline-flex shrink-0 items-center", className)}>
      <img src={logo.light} alt={name} className={cn(img, "dark:hidden")} />
      <img
        src={logo.dark}
        alt={name}
        className={cn(img, "hidden dark:block")}
      />
    </span>
  )
}
