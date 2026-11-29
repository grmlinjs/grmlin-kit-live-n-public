// ============================================================
// Site templates: plain React rendered to static HTML (no client JS)
// ============================================================
// Rendered by renderSiteHtml() on the server (published pages) and in the
// editor's preview iframe, so what you see is exactly what's published.
// Styles are inline CSS with a few variables: no Tailwind, no app CSS.
// ============================================================

import {
  IconAddressBook,
  IconBrandFacebook,
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTiktok,
  IconBrandWhatsapp,
  IconBrandX,
  IconBrandYoutube,
  IconClock,
  IconMail,
  IconMapPin,
  IconPhone,
  IconWorld,
} from "@tabler/icons-react"
import type { ComponentType } from "react"

import {
  FONTS,
  type SiteContent,
  type SiteDesign,
  type SiteType,
  type Social,
} from "../sites-site-model"

const socialIcons: Record<Social, ComponentType<{ size?: number }>> = {
  website: IconWorld,
  instagram: IconBrandInstagram,
  x: IconBrandX,
  linkedin: IconBrandLinkedin,
  github: IconBrandGithub,
  youtube: IconBrandYoutube,
  tiktok: IconBrandTiktok,
  facebook: IconBrandFacebook,
  whatsapp: IconBrandWhatsapp,
}

/** Turn a handle or number into a link when people type "@jane" or "+1 555…". */
function socialHref(kind: Social, value: string) {
  if (/^https?:\/\//.test(value)) return value
  const handle = value.replace(/^@/, "")
  switch (kind) {
    case "whatsapp":
      return `https://wa.me/${value.replace(/[^\d]/g, "")}`
    case "instagram":
      return `https://instagram.com/${handle}`
    case "x":
      return `https://x.com/${handle}`
    case "github":
      return `https://github.com/${handle}`
    case "tiktok":
      return `https://tiktok.com/@${handle}`
    case "youtube":
      return `https://youtube.com/@${handle}`
    case "linkedin":
      return `https://linkedin.com/in/${handle}`
    case "facebook":
      return `https://facebook.com/${handle}`
    default:
      return `https://${value}`
  }
}

export function siteCss(design: SiteDesign) {
  const dark = design.theme === "dark"
  return `
:root{--accent:${design.accent};--bg:${dark ? "#0d1410" : "#f7f8f5"};--card:${dark ? "#151f19" : "#ffffff"};--fg:${dark ? "#eef3ec" : "#16241a"};--muted:${dark ? "#9fb0a3" : "#5d6b60"};--line:${dark ? "#26352b" : "#e3e8e0"};--font:${FONTS[design.font].stack}}
*{box-sizing:border-box;margin:0}
body{background:var(--bg);color:var(--fg);font-family:var(--font);line-height:1.5;-webkit-font-smoothing:antialiased;min-height:100vh}
a{color:inherit}
.wrap{max-width:560px;margin:0 auto;padding:56px 20px 40px;display:flex;flex-direction:column;gap:20px}
.center{text-align:center;align-items:center}
.avatar{width:96px;height:96px;border-radius:50%;object-fit:cover;border:3px solid var(--card);box-shadow:0 4px 18px rgba(0,0,0,.12)}
.mono{width:96px;height:96px;border-radius:50%;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:700}
h1{font-size:28px;line-height:1.15;letter-spacing:-.02em}
.headline{color:var(--muted);font-size:16px}
.bio{color:var(--muted);white-space:pre-line}
.links{display:flex;flex-direction:column;gap:12px;width:100%}
.link{display:block;padding:14px 18px;border-radius:14px;background:var(--card);border:1px solid var(--line);text-decoration:none;font-weight:600;text-align:center;transition:transform .15s}
.link:hover{transform:translateY(-1px);border-color:var(--accent)}
.socials{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.social{width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--card);border:1px solid var(--line);color:var(--fg)}
.social:hover{color:var(--accent);border-color:var(--accent)}
.card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:24px;display:flex;flex-direction:column;gap:14px}
.row{display:flex;gap:12px;align-items:flex-start;text-decoration:none}
.row svg{color:var(--accent);flex-shrink:0;margin-top:2px}
.btn{display:inline-flex;gap:8px;align-items:center;justify-content:center;padding:13px 20px;border-radius:12px;background:var(--accent);color:#fff;text-decoration:none;font-weight:700}
.qr{display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--muted);font-size:13px}
.qr svg{width:148px;height:148px;background:#fff;padding:8px;border-radius:12px}
.section h2{font-size:18px;margin-bottom:6px}
.section p{color:var(--muted);white-space:pre-line}
.hero{border-top:6px solid var(--accent)}
footer{text-align:center;color:var(--muted);font-size:12px;padding:24px 0}
footer a{text-decoration:none}
`
}

function Avatar({ content }: { content: SiteContent }) {
  return content.avatar ? (
    <img className="avatar" src={content.avatar} alt="" />
  ) : (
    <div className="mono">{content.name.trim()[0]?.toUpperCase() ?? "?"}</div>
  )
}

function Socials({ content }: { content: SiteContent }) {
  const entries = Object.entries(content.socials).filter(([, v]) => v) as [
    Social,
    string,
  ][]
  if (!entries.length) return null
  return (
    <nav className="socials" aria-label="Social links">
      {entries.map(([kind, value]) => {
        const Icon = socialIcons[kind]
        return (
          <a
            key={kind}
            className="social"
            href={socialHref(kind, value)}
            rel="noopener"
            aria-label={kind}
          >
            <Icon size={20} />
          </a>
        )
      })}
    </nav>
  )
}

function Links({ content }: { content: SiteContent }) {
  const links = content.links.filter((l) => l.url)
  if (!links.length) return null
  return (
    <div className="links">
      {links.map((l, i) => (
        <a key={i} className="link" href={l.url} rel="noopener">
          {l.label}
        </a>
      ))}
    </div>
  )
}

function LinksTemplate({ content }: { content: SiteContent }) {
  return (
    <main className="wrap center">
      <Avatar content={content} />
      <div>
        <h1>{content.name}</h1>
        {content.headline && <p className="headline">{content.headline}</p>}
      </div>
      {content.bio && <p className="bio">{content.bio}</p>}
      <Links content={content} />
      <Socials content={content} />
    </main>
  )
}

function VcardTemplate({
  content,
  qrSvg,
}: {
  content: SiteContent
  qrSvg?: string
}) {
  const c = content.contact
  const role = [c.jobTitle || content.headline, c.company]
    .filter(Boolean)
    .join(" · ")
  return (
    <main className="wrap">
      <div
        className="card hero center"
        style={{ textAlign: "center", alignItems: "center" }}
      >
        <Avatar content={content} />
        <h1>{content.name}</h1>
        {role && <p className="headline">{role}</p>}
        <a className="btn" href="/contact.vcf">
          <IconAddressBook size={18} /> Save contact
        </a>
      </div>
      <div className="card">
        {c.phone && (
          <a className="row" href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>
            <IconPhone size={20} /> <span>{c.phone}</span>
          </a>
        )}
        {c.email && (
          <a className="row" href={`mailto:${c.email}`}>
            <IconMail size={20} /> <span>{c.email}</span>
          </a>
        )}
        {c.address && (
          <a
            className="row"
            href={`https://maps.google.com/?q=${encodeURIComponent(c.address)}`}
            rel="noopener"
          >
            <IconMapPin size={20} /> <span>{c.address}</span>
          </a>
        )}
        {c.hours && (
          <div className="row">
            <IconClock size={20} />{" "}
            <span style={{ whiteSpace: "pre-line" }}>{c.hours}</span>
          </div>
        )}
        {content.socials.website && (
          <a
            className="row"
            href={socialHref("website", content.socials.website)}
            rel="noopener"
          >
            <IconWorld size={20} />{" "}
            <span>{content.socials.website.replace(/^https?:\/\//, "")}</span>
          </a>
        )}
      </div>
      {content.bio && (
        <p className="bio" style={{ textAlign: "center" }}>
          {content.bio}
        </p>
      )}
      <Links content={content} />
      <Socials content={content} />
      {qrSvg && (
        <div className="qr">
          <span dangerouslySetInnerHTML={{ __html: qrSvg }} />
          Scan to open this card
        </div>
      )}
    </main>
  )
}

function ProfileTemplate({ content }: { content: SiteContent }) {
  return (
    <main className="wrap">
      <div className="card hero">
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <Avatar content={content} />
          <div>
            <h1>{content.name}</h1>
            {content.headline && <p className="headline">{content.headline}</p>}
          </div>
        </div>
        {content.bio && <p className="bio">{content.bio}</p>}
      </div>
      {content.sections.map((s, i) => (
        <section key={i} className="card section">
          <h2>{s.title}</h2>
          <p>{s.body}</p>
        </section>
      ))}
      <Links content={content} />
      <Socials content={content} />
    </main>
  )
}

export function SiteTemplate({
  type,
  content,
  qrSvg,
  poweredBy,
}: {
  type: SiteType
  content: SiteContent
  qrSvg?: string
  poweredBy?: { name: string; url: string }
}) {
  return (
    <>
      {type === "vcard" ? (
        <VcardTemplate content={content} qrSvg={qrSvg} />
      ) : type === "profile" ? (
        <ProfileTemplate content={content} />
      ) : (
        <LinksTemplate content={content} />
      )}
      {poweredBy && (
        <footer>
          Made with <a href={poweredBy.url}>{poweredBy.name}</a>
        </footer>
      )}
    </>
  )
}
