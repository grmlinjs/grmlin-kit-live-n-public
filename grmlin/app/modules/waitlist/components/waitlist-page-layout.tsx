// The frame of every /waitlist page: centred title, a line, then the content.
import { Band } from "~/features/website/components/parts/website-parts-band-section"

export function WaitlistPageLayout({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <Band>
      <section>
        <div className="container flex max-w-xl flex-col gap-8">
          <div className="flex flex-col gap-4 text-center">
            <h1 className="text-[clamp(2rem,5vw,3.5rem)]">
              {title}
            </h1>
            <p className="text-base leading-snug text-muted-foreground">
              {description}
            </p>
          </div>
          {children}
        </div>
      </section>
    </Band>
  )
}
