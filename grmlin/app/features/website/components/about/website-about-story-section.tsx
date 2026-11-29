// About: the team, photo tiles beside the words.
// Sample words and photos: replace with yours.
import { Image } from "~/features/website/components/parts/website-parts-link-shims"

import { Band } from "~/features/website/components/parts/website-parts-band-section"

const PHOTOS = [
  { src: "/website/about/1.webp", alt: "Team collaboration" },
  { src: "/website/about/2.webp", alt: "Team workspace" },
  { src: "/website/about/3.webp", alt: "Modern workspace" },
]

const About = () => (
  <Band paper>
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="web-card space-y-6 p-8 text-lg md:p-12">
        <p className="web-mono text-muted-foreground">The team</p>
        <h2 className="text-[clamp(2rem,4vw,3rem)]">Small on purpose</h2>
        <div className="space-y-5 text-foreground/80">
          <p>
            We started building Grmlin in 2019 and launched in 2022. Every
            endpoint has been designed from the ground up — with no technical
            debt or legacy systems. We are purpose-built to power project
            management innovation for the next hundred years.
          </p>
          <p>
            We are 100% founder and team-owned, profitable, and we keep our team
            lean. Over time, this page will become more polished, but for now,
            we're focused on delivering for developers.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {PHOTOS.map((photo, i) => (
          <div
            key={photo.src}
            className={`web-card relative overflow-hidden ${i === 0 ? "col-span-2 aspect-[2/1]" : "aspect-square"}`}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  </Band>
)

export default About
