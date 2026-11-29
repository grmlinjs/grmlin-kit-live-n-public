# Grmlin colour profile

**The truth is `grmlin/app/app.css`** (`:root` for light, `.dark` for dark): shadcn/ui tokens in
OKLCH. Components only use the tokens (`bg-primary`, `text-muted-foreground`, `shadow-sm`…), so
changing a value there re-themes the app, the website, the portal and Studio. This page is the
summary. The docs site copies the same values into `grmlin-docs/src/styles/grmlin.css`; change both
together. (Rewritten 2026-11-26: the earlier version described a Geist theme that's gone.)

**Character:** calm zinc greys with one green accent; hairline edges drawn with shadows instead of
borders; Inter for text (13px in the app, 14px on the website); DM Sans for website headings, with
its alternate letters (`ss02`–`ss04`); Cal Sans as an occasional accent. Corners are tight in the
app (`--radius: 0.2rem`) and softer on the website (8px). The look follows Medusa's admin (MIT).

## Brand green

| Mode | OKLCH | Used for |
| --- | --- | --- |
| Light | `oklch(0.7230 0.2190 149.5790)` | `--primary`: buttons, the focus ring, the active nav item |
| Dark | `oklch(0.6270 0.1940 149.2140)` | the same roles, a step darker |
| Dark focus ring | `oklch(0.8003 0.1821 151.7110)` | `--ring` and `--sidebar-ring` in dark mode |

Text on the green is white in both modes. Studio → Site edits `--primary` in `:root` (your brand
colour). On white, green *text* (links) needs a deeper shade to stay readable: the docs site uses
`oklch(0.5 0.15 150)`.

## Greys

| Role | Light | Dark |
| --- | --- | --- |
| Page (`--background`) | `#fafafa` | `#18181b` |
| Cards, popovers | white | `#212124`, `#27272a` |
| Text (`--foreground`) | `#18181b` | `#f4f4f5` |
| Secondary text (`--muted-foreground`) | `#71717a` | `#a1a1aa` |
| Hover, tags (`--muted`) | `#f4f4f5` | `#27272a` |
| Lines (`--border`) | `#e4e4e7` | white at 8% |
| Danger (`--destructive`) | `#e11d48` | `#fb7185` |

## Fonts

| Font | Where | Loaded from |
| --- | --- | --- |
| Inter Variable | All body text | `@fontsource-variable/inter` |
| DM Sans Variable | Website (and docs) headings | `@fontsource-variable/dm-sans` |
| Cal Sans SemiBold | Accent (`font-cal`) | `grmlin/public/fonts/CalSans-SemiBold.woff2` |

## Edges and depth

Each shadow level carries its own 1px hairline, so components need no border: `2xs` a bare
hairline, `xs` buttons and fields, `sm` cards, `md` cards on hover, `lg` menus and popovers, `xl` and
`2xl` dialogs. In dark mode each adds a faint light rim on top.
