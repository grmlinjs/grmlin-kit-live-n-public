// A highlighted code block. Highlighting runs in the browser (Shiki, loaded on
// first use), so it works on a static site with no server.
import { DynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock"
import { type HTMLAttributes } from "react"

import { cn } from "@/lib/utils"

export function CodeBlock({
  code,
  lang,
  className,
}: HTMLAttributes<HTMLElement> & { code: string; lang: string }) {
  return (
    <DynamicCodeBlock
      lang={lang}
      code={code}
      codeblock={{ className: cn("[&_pre]:text-sm", className) }}
    />
  )
}
