// What people say: a dark band, the heading on the left and the quotes in two
// ruled columns on the right. The quotes are samples: put your customers' here.
import { Link } from "~/features/website/components/parts/website-parts-link-shims"

import { ArrowRight } from "lucide-react"

import { Band } from "~/features/website/components/parts/website-parts-band-section"
import { publicConfig } from "~/config/public"
import { Button } from "~ui/primitives/button"

const QUOTES = [
  {
    quote: "We're misusing Grmlin as a CRM and it still works!",
    author: "Amy Chase",
    role: "PM",
    company: "Mercury Finance",
  },
  {
    quote: "I was able to replace 80% of my team with Grmlin bots.",
    author: "Jonas Kotara",
    role: "Lead Engineer",
    company: "Mercury Finance",
  },
  {
    quote: "Founder Mode is hard enough without having a really nice PM app.",
    author: "Kevin Yam",
    role: "Founder",
    company: "Mercury Finance",
  },
  {
    quote: "I can use the tool as a substitute from my PM.",
    author: "Kundo Marta",
    role: "Founder",
    company: "Mercury Finance",
  },
]

export const Testimonials = () => (
  <Band ink>
    <div className="grid gap-12 lg:grid-cols-[19rem_1fr] lg:gap-16">
      <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
        <h2 className="web-title-s">Loved by solo builders.</h2>
        <p className="text-(--web-text)">
          One person, one codebase, a real business. Here's what builders say
          after shipping with it.
        </p>
        {publicConfig.modules.blog && (
          <Button
            variant="outline"
            render={<Link href="/blog" />}
            nativeButton={false}
          >
            Read the blog <ArrowRight />
          </Button>
        )}
      </div>

      <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
        {QUOTES.map((q) => (
          <li
            key={q.author}
            className="web-rule flex flex-col justify-between gap-6"
          >
            <blockquote className="font-display text-xl leading-snug">
              “{q.quote}”
            </blockquote>
            <p className="text-(--web-text)">
              <span className="text-foreground">{q.author}</span>, {q.role},{" "}
              {q.company}
            </p>
          </li>
        ))}
      </ul>
    </div>
  </Band>
)
