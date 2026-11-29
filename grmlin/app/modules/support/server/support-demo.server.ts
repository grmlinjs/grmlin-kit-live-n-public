// Demo tickets for Grmlin Inc (bun run grm:db:seed): nine, open (they need you),
// waiting on the customer, and closed. Safe to run again (fixed ids).
import { eq } from "drizzle-orm"

import type { DemoSeedContext } from "~grmcore/modules/api"
import { db, schema } from "~neon/db.server"

import { supportMessage, supportTicket } from "../schema"

const hoursAgo = (h: number) => new Date(Date.now() - h * 36e5)

type Demo = {
  id: string
  subject: string
  status: "open" | "waiting" | "closed"
  by: string
  messages: [fromStaff: boolean, hours: number, body: string][]
}

const TICKETS: Demo[] = [
  {
    id: "seed_ticket_domain",
    subject: "Can Whatever use our own domain?",
    status: "open",
    by: "lena@grmlin.example",
    messages: [
      [
        false,
        3,
        "Hi! We'd love whatever.grmlin.example to point at our Whatever page instead of the subdomain. Is that possible on Pro?",
      ],
    ],
  },
  {
    id: "seed_ticket_invoice",
    subject: "Invoice needs our VAT number",
    status: "waiting",
    by: "owner@example.com",
    messages: [
      [
        false,
        30,
        "Our last invoice is missing the company VAT number. Can you add it?",
      ],
      [
        true,
        26,
        "Sure. You can add it yourself under Billing → Manage billing, and new invoices will include it. Want me to reissue last month's once it's in?",
      ],
    ],
  },
  {
    id: "seed_ticket_invite",
    subject: "Invite email didn't arrive",
    status: "closed",
    by: "kofi@grmlin.example",
    messages: [
      [
        false,
        120,
        "I invited new.hire@example.com but they say nothing arrived.",
      ],
      [
        true,
        118,
        "Found it: their mail server delayed it. It's delivered now. Closing this, reply if it happens again!",
      ],
      [false, 117, "Got it, thanks!"],
    ],
  },
  {
    id: "seed_ticket_export",
    subject: "Export our sites list as CSV?",
    status: "open",
    by: "hana@grmlin.example",
    messages: [
      [
        false,
        1,
        "We report on our sites every month. A CSV export would save us a lot of copying.",
      ],
    ],
  },
  {
    id: "seed_ticket_2fa",
    subject: "Lost my authenticator app",
    status: "open",
    by: "diego@grmlin.example",
    messages: [
      [
        false,
        8,
        "New phone, and the authenticator didn't come across. I still have my backup codes somewhere, but where do I enter them?",
      ],
      [
        true,
        7,
        'On the sign-in page, after your password, choose "Use a backup code". Each code works once.',
      ],
      [false, 5, "Found them, but the first one says it's invalid?"],
    ],
  },
  {
    id: "seed_ticket_seats",
    subject: "How many people can we add on Pro?",
    status: "waiting",
    by: "grace@grmlin.example",
    messages: [
      [
        false,
        50,
        "We're growing. Is there a limit on team members on the Pro plan?",
      ],
      [
        true,
        46,
        "No seat limit on Pro. Do you also need guests in the portal? Those are unlimited too.",
      ],
    ],
  },
  {
    id: "seed_ticket_logo",
    subject: "Our logo looks blurry in the sidebar",
    status: "waiting",
    by: "omar@grmlin.example",
    messages: [
      [
        false,
        70,
        "The space logo we uploaded is a bit soft. What size should it be?",
      ],
      [
        true,
        66,
        "Use a square image of at least 256×256 px, PNG or SVG. Could you try re-uploading one?",
      ],
    ],
  },
  {
    id: "seed_ticket_api",
    subject: "API key returns 403 on billing",
    status: "closed",
    by: "kofi@grmlin.example",
    messages: [
      [
        false,
        200,
        "Our reporting script gets 403 on /billing with a member key.",
      ],
      [
        true,
        196,
        "Billing needs a key with an admin role (billing:manage). Create a new key with role admin and it'll work.",
      ],
      [false, 195, "That was it, thanks!"],
    ],
  },
  {
    id: "seed_ticket_rename",
    subject: "Renamed our space, old links?",
    status: "closed",
    by: "owner@example.com",
    messages: [
      [false, 300, "If we rename our space, do the old links break?"],
      [
        true,
        299,
        "No: old addresses keep redirecting for 90 days, and nobody else can claim them meanwhile.",
      ],
    ],
  },
]

export async function seedDemo({ spaceId }: DemoSeedContext) {
  const d = db()
  for (const t of TICKETS) {
    const [person] = await d
      .select({
        id: schema.user.id,
        name: schema.user.name,
        email: schema.user.email,
      })
      .from(schema.user)
      .where(eq(schema.user.email, t.by))
      .limit(1)
    const last = t.messages.at(-1)!
    const values = {
      spaceId,
      subject: t.subject,
      status: t.status,
      createdBy: person?.id ?? null,
      createdByName: person?.name ?? t.by,
      createdByEmail: t.by,
      createdAt: hoursAgo(t.messages[0]![1]),
      lastMessageAt: hoursAgo(last[1]),
      lastFromStaff: last[0],
    }
    await d
      .insert(supportTicket)
      .values({ id: t.id, ...values })
      .onConflictDoUpdate({ target: supportTicket.id, set: values })
    await d.delete(supportMessage).where(eq(supportMessage.ticketId, t.id))
    await d.insert(supportMessage).values(
      t.messages.map(([fromStaff, hours, body], i) => ({
        id: `${t.id}_${i}`,
        spaceId,
        ticketId: t.id,
        authorId: fromStaff ? null : (person?.id ?? null),
        authorName: fromStaff ? "Grmlin support" : (person?.name ?? t.by),
        fromStaff,
        body,
        createdAt: hoursAgo(hours),
      }))
    )
  }
  return { tickets: TICKETS.length }
}
