import { Link } from "~/features/website/components/parts/website-parts-link-shims"

import {
  IconBrandGithub as Github,
  IconBrandLinkedin as Linkedin,
  IconBrandX as Twitter,
  IconBrandYoutube as Youtube,
} from "@tabler/icons-react"

import { ContactForm } from "~/features/website/components/contact/website-contact-form"
import { siteConfig } from "~/config/site"
import { Band } from "~/features/website/components/parts/website-parts-band-section"

const socials = [
  { label: "GitHub", href: siteConfig.social.github, icon: Github },
  { label: "X", href: siteConfig.social.x, icon: Twitter },
  { label: "YouTube", href: siteConfig.social.youtube, icon: Youtube },
  { label: "LinkedIn", href: siteConfig.social.linkedin, icon: Linkedin },
].filter((s) => s.href)

const contactInfo = [
  {
    title: "Email us",
    content: (
      <Link
        href={`mailto:${siteConfig.email}`}
        className="mt-4 block text-lg break-all hover:text-(--web-primary-text)"
      >
        {siteConfig.email}
      </Link>
    ),
  },
  {
    title: "Follow us",
    content: (
      <div className="mt-3 flex gap-6 lg:gap-10">
        {socials.map(({ label, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="text-muted-foreground hover:text-foreground"
          >
            <Icon className="size-5" />
            <span className="sr-only">{label}</span>
          </Link>
        ))}
      </div>
    ),
  },
]

export default function Contact() {
  return (
    <Band paper>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-14">
        <ul className="space-y-4">
          {contactInfo.map((info) => (
            <li key={info.title} className="web-card p-7">
              <h2 className="web-mono text-muted-foreground">{info.title}</h2>
              {info.content}
            </li>
          ))}
        </ul>
        <div className="web-card p-7 md:p-10">
          <h2 className="mb-6 text-2xl">Inquiries</h2>
          <ContactForm />
        </div>
      </div>
    </Band>
  )
}
