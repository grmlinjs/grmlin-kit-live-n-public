// vCard 3.0 for "Save contact" (served at <slug>.<domain>/contact.vcf).
import type { SiteContent } from "./sites-site-model"

const v = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/[,;]/g, (c) => `\\${c}`)

export function toVcard(content: SiteContent, url: string) {
  const c = content.contact
  const [first, ...rest] = content.name.trim().split(/\s+/)
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${v(rest.join(" "))};${v(first ?? "")};;;`,
    `FN:${v(content.name)}`,
    c.company && `ORG:${v(c.company)}`,
    (c.jobTitle || content.headline) &&
      `TITLE:${v(c.jobTitle || content.headline)}`,
    c.phone && `TEL;TYPE=CELL:${v(c.phone)}`,
    c.email && `EMAIL;TYPE=INTERNET:${v(c.email)}`,
    c.address && `ADR;TYPE=WORK:;;${v(c.address)};;;;`,
    `URL:${url}`,
    content.avatar && `PHOTO;VALUE=URI:${content.avatar}`,
    content.bio && `NOTE:${v(content.bio)}`,
    "END:VCARD",
  ].filter(Boolean)
  return lines.join("\r\n") + "\r\n"
}
