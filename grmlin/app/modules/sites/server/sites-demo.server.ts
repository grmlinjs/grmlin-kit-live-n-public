// Demo sites for Grmlin Inc (bun run grm:db:seed): twelve, two of them drafts.
// Open them at http://whatever.localhost:5173, ada.localhost, kofi.localhost…
import type { DemoSeedContext } from "~grmcore/modules/api"
import { db } from "~neon/db.server"

import { site } from "../schema"
import {
  ACCENTS,
  siteContentSchema,
  siteDesignSchema,
  type SiteType,
} from "../sites-site-model"

async function upsert(
  spaceId: string,
  s: {
    slug: string
    type: SiteType
    published: boolean
    content: Record<string, unknown>
  }
) {
  const values = {
    spaceId,
    type: s.type,
    published: s.published,
    // Through the schema, so demo rows look exactly like edited ones.
    content: siteContentSchema.parse(s.content),
    design: siteDesignSchema.parse({ accent: ACCENTS[0] }),
  }
  await db()
    .insert(site)
    .values({ id: `seed_site_${s.slug}`, slug: s.slug, ...values })
    .onConflictDoUpdate({ target: site.slug, set: values })
}

export async function seedDemo({ spaceId, appUrl: app }: DemoSeedContext) {
  // Full URLs: published pages live on other hosts (<slug>.localhost).
  const img = (path: string) => `${app}${path}`
  await upsert(spaceId, {
    slug: "whatever",
    type: "links",
    published: true,
    content: {
      name: "Whatever",
      headline: "By Grmlin Inc",
      bio: "Whatever is the product you're building. Put yours here.",
      avatar: img("/seed/grmlin-logo.webp"),
      links: [
        { label: "Try Whatever free", url: `${app}/signup` },
        { label: "Pricing", url: `${app}/pricing` },
        { label: "Docs", url: `${app}/docs` },
        { label: "What's new", url: `${app}/blog` },
      ],
      socials: { github: "grmlin", x: "@grmlin", website: app },
    },
  })
  await upsert(spaceId, {
    slug: "ada",
    type: "vcard",
    published: true,
    content: {
      name: "Ada Owner",
      headline: "Founder, Grmlin Inc",
      bio: "Building Whatever. Happy to talk shop.",
      avatar: img("/seed/people/maya.webp"),
      contact: {
        company: "Grmlin Inc",
        jobTitle: "Founder & CEO",
        email: "owner@example.com",
        phone: "+1 555 0100",
        address: "1 Whatever Way, Springfield",
        hours: "Mon–Fri, 9:00–17:00",
      },
      socials: { linkedin: "ada-owner", website: app },
    },
  })
  await upsert(spaceId, {
    slug: "grmlin-inc",
    type: "profile",
    published: true,
    content: {
      name: "Grmlin Inc",
      headline: "We make Whatever",
      bio: "A small team building Whatever: the thing your customers can't stop using.",
      avatar: img("/seed/grmlin-logo.webp"),
      sections: [
        {
          title: "What we do",
          body: "We build and run Whatever, a product for teams of every size.",
        },
        {
          title: "Who we are",
          body: "Ada, Kofi and Lena: three people, one product, no meetings on Fridays.",
        },
      ],
      links: [{ label: "Meet Whatever", url: app }],
      contact: { company: "Grmlin Inc", email: "hello@grmlin.example" },
    },
  })
  await upsert(spaceId, {
    slug: "whatever-beta",
    type: "links",
    published: false,
    content: {
      name: "Whatever Beta",
      bio: "Not live yet: a draft to try publishing.",
    },
  })
  const card = (
    slug: string,
    name: string,
    jobTitle: string,
    email: string,
    avatar?: string
  ) =>
    upsert(spaceId, {
      slug,
      type: "vcard",
      published: true,
      content: {
        name,
        headline: `${jobTitle}, Grmlin Inc`,
        bio: "Works on Whatever. Say hello.",
        ...(avatar ? { avatar: img(avatar) } : {}),
        contact: { company: "Grmlin Inc", jobTitle, email },
        socials: { website: app },
      },
    })
  await card(
    "kofi",
    "Kofi Mensah",
    "Head of Product",
    "kofi@grmlin.example",
    "/seed/people/kofi.webp"
  )
  await card(
    "lena",
    "Lena Ortiz",
    "Customer Success",
    "lena@grmlin.example",
    "/seed/people/lena.webp"
  )
  await card("hana", "Hana Sato", "Engineering Lead", "hana@grmlin.example")
  await upsert(spaceId, {
    slug: "whatever-docs",
    type: "links",
    published: true,
    content: {
      name: "Whatever Docs",
      headline: "Everything about Whatever",
      bio: "Guides, the API and what changed.",
      avatar: img("/seed/grmlin-logo.webp"),
      links: [
        { label: "Getting started", url: `${app}/docs` },
        { label: "API reference", url: `${app}/api/openapi.json` },
        { label: "Changelog", url: `${app}/blog` },
      ],
    },
  })
  await upsert(spaceId, {
    slug: "whatever-careers",
    type: "profile",
    published: true,
    content: {
      name: "Work on Whatever",
      headline: "Grmlin Inc is hiring",
      bio: "A small, calm team. Remote first, Fridays off-meetings.",
      avatar: img("/seed/grmlin-logo.webp"),
      sections: [
        { title: "Open roles", body: "Product designer · Support engineer" },
        {
          title: "How we work",
          body: "Written first, async by default, one product.",
        },
      ],
      links: [{ label: "Apply", url: `${app}/contact` }],
      contact: { company: "Grmlin Inc", email: "jobs@grmlin.example" },
    },
  })
  await upsert(spaceId, {
    slug: "grmlin-events",
    type: "links",
    published: true,
    content: {
      name: "Grmlin Events",
      headline: "Meetups and webinars",
      bio: "Where to find the team this season.",
      avatar: img("/seed/grmlin-logo.webp"),
      links: [
        { label: "Whatever 2.0 launch webinar", url: `${app}/blog` },
        { label: "Office hours (monthly)", url: `${app}/contact` },
      ],
    },
  })
  await upsert(spaceId, {
    slug: "grmlin-support",
    type: "profile",
    published: true,
    content: {
      name: "Grmlin Support",
      headline: "We answer within a day",
      bio: "Stuck with Whatever? We're here.",
      avatar: img("/seed/grmlin-logo.webp"),
      sections: [
        { title: "Hours", body: "Mon–Fri, 9:00–17:00 CET" },
        {
          title: "Fastest way",
          body: "Open a ticket from your space: Support → New ticket.",
        },
      ],
      contact: { company: "Grmlin Inc", email: "support@grmlin.example" },
    },
  })
  await upsert(spaceId, {
    slug: "whatever-launch",
    type: "links",
    published: false,
    content: {
      name: "Whatever 2.0",
      bio: "Launch page, still a draft.",
    },
  })
  return { sites: 12 }
}
