// What a site is: its type, its content and its design. Shared by the editor,
// the /api validation and the renderer.
import { z } from "zod"

export const SITE_TYPES = {
  links: {
    label: "Link in bio",
    description: "Avatar, short bio and a stack of links.",
  },
  vcard: {
    label: "Business card",
    description: "Contact details, Save-contact button and a QR code.",
  },
  profile: {
    label: "Profile",
    description: "About, services and links, like a one-page website.",
  },
} as const
export type SiteType = keyof typeof SITE_TYPES

export const SOCIALS = [
  "website",
  "instagram",
  "x",
  "linkedin",
  "github",
  "youtube",
  "tiktok",
  "facebook",
  "whatsapp",
] as const
export type Social = (typeof SOCIALS)[number]

// Web, email and phone links only: a "javascript:" link would run code when
// a visitor taps it.
const url = z
  .string()
  .trim()
  .url("Use a full URL (https://…)")
  .refine((v) => /^(https?:\/\/|mailto:|tel:)/i.test(v), {
    message: "Use a link that starts with https://",
  })
  .or(z.literal(""))

export const siteContentSchema = z.object({
  name: z.string().trim().min(1, "Add a name").max(80),
  headline: z.string().trim().max(120).default(""),
  bio: z.string().trim().max(1000).default(""),
  avatar: url.default(""),
  links: z
    .array(z.object({ label: z.string().trim().min(1).max(60), url }))
    .max(30)
    .default([]),
  socials: z
    .partialRecord(z.enum(SOCIALS), z.string().trim().max(200))
    .default({}),
  contact: z
    .object({
      company: z.string().trim().max(80).default(""),
      jobTitle: z.string().trim().max(80).default(""),
      email: z.string().trim().max(120).default(""),
      phone: z.string().trim().max(40).default(""),
      address: z.string().trim().max(200).default(""),
      hours: z.string().trim().max(300).default(""),
    })
    .default({
      company: "",
      jobTitle: "",
      email: "",
      phone: "",
      address: "",
      hours: "",
    }),
  /** Profile sections: "Services", "About", … */
  sections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(60),
        body: z.string().trim().max(1500),
      })
    )
    .max(10)
    .default([]),
})
export type SiteContent = z.infer<typeof siteContentSchema>

export const ACCENTS = [
  "#1a7727",
  "#63a91f",
  "#2563eb",
  "#7c3aed",
  "#db2777",
  "#ea580c",
  "#0f766e",
  "#111827",
] as const
export const FONTS = {
  sans: {
    label: "Clean",
    stack: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
  serif: { label: "Classic", stack: "Georgia, 'Times New Roman', serif" },
  rounded: {
    label: "Friendly",
    stack: "ui-rounded, 'SF Pro Rounded', 'Nunito', system-ui, sans-serif",
  },
  mono: {
    label: "Technical",
    stack: "ui-monospace, 'SFMono-Regular', Menlo, monospace",
  },
} as const

export const siteDesignSchema = z.object({
  theme: z.enum(["light", "dark"]).default("light"),
  accent: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i, "Use a hex colour like #1a7727")
    .default("#1a7727"),
  font: z
    .enum(Object.keys(FONTS) as [keyof typeof FONTS, ...(keyof typeof FONTS)[]])
    .default("sans"),
})
export type SiteDesign = z.infer<typeof siteDesignSchema>

export type SiteRecord = {
  id: string
  slug: string
  type: SiteType
  content: SiteContent
  design: SiteDesign
  published: boolean
  updatedAt: string
}

/** A row of the sites list: no content or design, which the list never shows. */
export type SiteSummary = Omit<SiteRecord, "content" | "design"> & {
  name: string
}

export function defaultContent(type: SiteType, name: string): SiteContent {
  return siteContentSchema.parse({
    name,
    headline: type === "vcard" ? "Founder" : "",
    bio: type === "links" ? "Hi! Here's where to find me." : "",
    links:
      type === "vcard"
        ? []
        : [{ label: "My website", url: "https://example.com" }],
    sections:
      type === "profile"
        ? [
            {
              title: "What I do",
              body: "Tell visitors what you offer and who it's for.",
            },
          ]
        : [],
  })
}

export const defaultDesign = (): SiteDesign => siteDesignSchema.parse({})
