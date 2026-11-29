import {
  CrownIcon,
  MailIcon,
  MoreHorizontalIcon,
  Trash2Icon,
  UserMinusIcon,
} from "lucide-react"
import {
  Form,
  redirect,
  useFetcher,
  type FetcherWithComponents,
} from "react-router"
import { useState } from "react"

import { useConfirm } from "~ui/shared/shared-confirm-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "~ui/primitives/avatar"
import { Badge } from "~ui/primitives/badge"
import { Input } from "~ui/primitives/input"
import {
  Section,
  SectionContent,
  SectionEmpty,
} from "~ui/shared/shared-section-card"
import { StatusBadge } from "~ui/shared/shared-status-badge"
import { Button } from "~ui/primitives/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~ui/primitives/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~ui/primitives/select"
import { PageBody, PageHeader } from "~/shell/shell-page-header"
import { inviteSchema } from "~/features/space/space-schemas"
import { useSpace } from "~/features/space/space-current"
import { authClient } from "~/features/auth/auth-client"
import { FormAlert } from "~/shared/forms/shared-forms-alert-banner"
import { SubmitButton } from "~/shared/forms/shared-forms-submit-button"
import { TextField } from "~/shared/forms/shared-forms-text-field"
import { requireSpace } from "~/features/auth/auth-guards"
import {
  GUEST_ROLE,
  isTeamRole,
  roleCan,
  roleLabel,
  roles,
  TEAM_ROLES,
} from "~/features/auth/auth-permissions"
import { parseForm, type FormResult } from "~/lib/forms"
import { OWNER } from "~grmcore/roles"
import { spacePath } from "~grmcore/modules/areas"

import type { Route } from "./+types/index"

export const meta = () => [
  { title: "Team" },
  { name: "robots", content: "noindex" },
]

/** Roles you can invite as or switch to (owners are made, not invited). */
const PICKABLE = TEAM_ROLES.filter((r) => r !== OWNER)
/** What an owner becomes when stepping down: a role that still manages people. */
const STEP_DOWN_ROLE =
  PICKABLE.find((r) => roleCan(r, "member:invite")) ?? PICKABLE[0]

export async function clientLoader({
  request,
  params,
}: Route.ClientLoaderArgs) {
  const { session, workspace } = await requireSpace(request, params.slug)
  if (!roleCan(workspace.role, "member:invite"))
    throw redirect(spacePath(workspace.slug))
  const { data } = await authClient().organization.getFullOrganization({
    query: { organizationId: workspace.id },
  })
  return {
    me: session.user.id,
    members: data?.members ?? [],
    invitations: (data?.invitations ?? []).filter(
      (i) => i.status === "pending"
    ),
  }
}

// Better Auth checks every one of these against the roles again.
export async function clientAction({
  request,
}: Route.ClientActionArgs): Promise<FormResult> {
  const form = await request.formData()
  const intent = String(form.get("intent"))
  const organizationId = String(form.get("organizationId"))
  const org = authClient().organization
  const setRole = (memberId: string, role: string) =>
    org.updateMemberRole({
      memberId,
      role: role as "member",
      organizationId,
    })

  if (intent.startsWith("invite")) {
    const { data, fieldErrors } = parseForm(inviteSchema, form)
    if (!data) return { fieldErrors, intent }
    const { error } = await org.inviteMember({
      email: data.email,
      role: data.role as "member",
      organizationId,
    })
    if (error)
      return {
        error: error.message ?? "Could not send the invitation.",
        intent,
      }
    return { success: `Invitation sent to ${data.email}.`, intent }
  }
  if (intent === "cancel") {
    const { error } = await org.cancelInvitation({
      invitationId: String(form.get("invitationId")),
    })
    return error
      ? { error: error.message ?? "Could not cancel it.", intent: "list" }
      : { success: "Invitation cancelled.", intent: "list" }
  }
  if (intent === "remove") {
    const { error } = await org.removeMember({
      memberIdOrEmail: String(form.get("memberId")),
      organizationId,
    })
    return error
      ? { error: error.message, intent: "list" }
      : { success: "Removed.", intent: "list" }
  }
  if (intent === "role") {
    const { error } = await setRole(
      String(form.get("memberId")),
      String(form.get("role"))
    )
    return error
      ? { error: error.message, intent: "list" }
      : { success: "Role updated.", intent: "list" }
  }
  if (intent === "transfer") {
    // Make them an owner first, so the space is never without one.
    const made = await setRole(String(form.get("memberId")), OWNER)
    if (made.error) return { error: made.error.message, intent: "list" }
    const me = await setRole(String(form.get("myMemberId")), STEP_DOWN_ROLE!)
    return me.error
      ? {
          error: `They're an owner now, but you couldn't step down: ${me.error.message}`,
          intent: "list",
        }
      : { success: "Ownership transferred.", intent: "list" }
  }
  return { error: "Unknown action." }
}

type Member = Route.ComponentProps["loaderData"]["members"][number]

function InviteForm({
  organizationId,
  guest,
  result,
}: {
  organizationId: string
  guest?: boolean
  result?: FormResult
}) {
  const intent = guest ? "invite-guest" : "invite-team"
  const r = result?.intent === intent ? result : undefined
  return (
    <Form method="post" className="flex flex-col gap-3">
      <input type="hidden" name="organizationId" value={organizationId} />
      <FormAlert result={r} />
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-56 flex-1">
          <TextField
            id={`${intent}-email`}
            name="email"
            type="email"
            label="Email"
            placeholder="name@company.com"
            required
            result={r}
          />
        </div>
        {guest ? (
          <input type="hidden" name="role" value={GUEST_ROLE} />
        ) : (
          <RoleSelect name="role" defaultValue={PICKABLE.at(-1)} />
        )}
        <SubmitButton intent={intent}>
          <MailIcon /> Invite{" "}
          {guest && GUEST_ROLE ? roleLabel(GUEST_ROLE).toLowerCase() : ""}
        </SubmitButton>
      </div>
    </Form>
  )
}

function RoleSelect(props: {
  name?: string
  value?: string
  defaultValue?: string
  onValueChange?: (role: string) => void
  small?: boolean
}) {
  const { small, onValueChange, ...rest } = props
  return (
    <Select {...rest} onValueChange={(v) => v && onValueChange?.(v)}>
      <SelectTrigger className={small ? "h-8 w-28" : "w-32"}>
        <SelectValue>
          {(v: string | null) => (v ? roleLabel(v) : "")}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {PICKABLE.map((r) => (
          <SelectItem key={r} value={r}>
            <span>{roleLabel(r)}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** "Ada Owner" → "AO" (when there's no picture). */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

function MemberRow({
  m,
  me,
  owners,
  fetcher,
}: {
  m: Member
  /** Your own membership. */
  me: Member | undefined
  owners: number
  /** Row actions share one fetcher; the page shows its result. */
  fetcher: FetcherWithComponents<FormResult>
}) {
  const confirm = useConfirm()
  const { workspace, can } = useSpace()
  const organizationId = workspace.id
  const isMe = m.userId === me?.userId
  const iAmOwner = me?.role === OWNER
  const isOwner = m.role === OWNER
  const guest = !isTeamRole(m.role)
  // Only owners touch owners (Better Auth enforces the same).
  const canChangeRole =
    can("member:update") && !isMe && !guest && (!isOwner || iAmOwner)
  const canRemove = can("member:remove") && !isMe && (!isOwner || iAmOwner)
  const send = (data: Record<string, string>) =>
    fetcher.submit({ organizationId, ...data }, { method: "post" })

  const makeOwner = async () => {
    if (
      await confirm({
        title: `Make ${m.user.name} an owner?`,
        description:
          "Owners can do everything, including billing and deleting the space. You stay an owner too.",
        confirmText: "Make owner",
      })
    )
      send({ intent: "role", memberId: m.id, role: OWNER })
  }
  const transfer = async () => {
    if (
      await confirm({
        title: `Transfer ownership to ${m.user.name}?`,
        description: (
          <>
            They become the owner and your role becomes{" "}
            {roleLabel(STEP_DOWN_ROLE ?? "member")}. The subscription belongs to
            the space, so it stays as it is and {m.user.name} takes over its
            billing.
          </>
        ),
        confirmText: "Transfer ownership",
      })
    )
      send({ intent: "transfer", memberId: m.id, myMemberId: me!.id })
  }
  const stepDown = async () => {
    if (
      await confirm({
        title: "Step down as owner?",
        description: `Your role becomes ${roleLabel(STEP_DOWN_ROLE ?? "member")}. The other owners keep the space.`,
        confirmText: "Step down",
      })
    )
      send({ intent: "role", memberId: m.id, role: STEP_DOWN_ROLE! })
  }
  const remove = async () => {
    if (
      await confirm({
        title: `Remove ${m.user.name}?`,
        description: "They lose access to this space.",
        destructive: true,
        confirmText: "Remove",
      })
    )
      send({ intent: "remove", memberId: m.id })
  }

  const ownerActions = iAmOwner && !guest && !isOwner && !isMe
  const canStepDown = isMe && isOwner && owners > 1 && STEP_DOWN_ROLE
  const hasMenu = ownerActions || canStepDown || canRemove

  return (
    <div className="flex flex-wrap items-center gap-3 px-6 py-3">
      <Avatar className="size-8 rounded-md">
        {m.user.image && <AvatarImage src={m.user.image} alt="" />}
        <AvatarFallback className="rounded-md text-xs">
          {initials(m.user.name)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">
          {m.user.name}{" "}
          {isMe && (
            <span className="font-normal text-muted-foreground">(you)</span>
          )}
        </div>
        <div className="truncate text-sm text-muted-foreground">
          {m.user.email}
        </div>
      </div>
      {canChangeRole && !isOwner ? (
        <RoleSelect
          small
          value={m.role}
          onValueChange={(role) =>
            send({ intent: "role", memberId: m.id, role })
          }
        />
      ) : (
        <Badge variant={isOwner ? "default" : "secondary"}>
          {roleLabel(m.role)}
        </Badge>
      )}
      {hasMenu ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`More for ${m.user.name}`}
              />
            }
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {ownerActions && (
              <>
                <DropdownMenuItem onClick={makeOwner}>
                  <CrownIcon /> Make owner
                </DropdownMenuItem>
                <DropdownMenuItem onClick={transfer}>
                  <CrownIcon /> Transfer ownership
                </DropdownMenuItem>
              </>
            )}
            {canStepDown && (
              <DropdownMenuItem onClick={stepDown}>
                <UserMinusIcon /> Step down as owner
              </DropdownMenuItem>
            )}
            {canRemove && (
              <>
                {(ownerActions || canStepDown) && <DropdownMenuSeparator />}
                <DropdownMenuItem variant="destructive" onClick={remove}>
                  <Trash2Icon /> Remove
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <span className="size-7" />
      )}
    </div>
  )
}

export default function TeamPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { members, invitations, me } = loaderData
  const { workspace } = useSpace()
  // Row actions (role, transfer, remove, cancel) go through a fetcher, so the
  // result survives the reload of the list that follows.
  const fetcher = useFetcher<FormResult>()
  const mine = members.find((m) => m.userId === me)
  const team = members.filter((m) => isTeamRole(m.role))
  const guests = members.filter((m) => !isTeamRole(m.role))
  const guestList = useLongList(guests)
  const owners = members.filter((m) => m.role === OWNER).length
  const listResult = fetcher.state === "idle" ? fetcher.data : undefined
  const guestLabel = GUEST_ROLE ? roles[GUEST_ROLE]!.label : null

  return (
    <>
      <PageHeader
        title="Team"
        description={`Who can access ${workspace.name}.`}
      />
      <PageBody>
        <FormAlert result={listResult} />
        <Section
          title="Team"
          description={`People who work in this space, at /space/${workspace.slug}.`}
        >
          <SectionContent>
            <InviteForm organizationId={workspace.id} result={actionData} />
          </SectionContent>
          {team.map((m) => (
            <MemberRow
              key={m.id}
              m={m}
              me={mine}
              owners={owners}
              fetcher={fetcher}
            />
          ))}
        </Section>

        {GUEST_ROLE && (
          <Section
            title={`${guestLabel}s`}
            description={
              <>
                People outside the team. They sign in to your portal at{" "}
                <code>/portal/{workspace.slug}</code>.
              </>
            }
          >
            <SectionContent>
              <InviteForm
                organizationId={workspace.id}
                guest
                result={actionData}
              />
            </SectionContent>
            {guestList.search}
            {guests.length === 0 && (
              <SectionEmpty title={`No ${guestLabel!.toLowerCase()}s yet`} />
            )}
            {guestList.shown.map((m) => (
              <MemberRow
                key={m.id}
                m={m}
                me={mine}
                owners={owners}
                fetcher={fetcher}
              />
            ))}
            {guestList.more}
          </Section>
        )}

        {invitations.length > 0 && (
          <Section
            title="Pending invitations"
            description="They join when they accept the email. Links last 7 days."
          >
            {invitations.map((i) => (
              <div key={i.id} className="flex items-center gap-3 px-6 py-3">
                <div className="min-w-0 flex-1 truncate text-sm">{i.email}</div>
                <Badge variant="secondary">{roleLabel(i.role)}</Badge>
                <StatusBadge tone="orange">
                  Expires {new Date(i.expiresAt).toLocaleDateString()}
                </StatusBadge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    fetcher.submit(
                      {
                        intent: "cancel",
                        invitationId: i.id,
                        organizationId: workspace.id,
                      },
                      { method: "post" }
                    )
                  }
                >
                  Cancel
                </Button>
              </div>
            ))}
          </Section>
        )}
      </PageBody>
    </>
  )
}

/** Guests can run to hundreds: past 20, a search box and the first 50. */
const LONG = 20
const PAGE = 50

function useLongList<T extends { user: { name: string; email: string } }>(
  rows: T[]
) {
  const [q, setQ] = useState("")
  const [all, setAll] = useState(false)
  const needle = q.trim().toLowerCase()
  const hits = needle
    ? rows.filter(
        (r) =>
          r.user.name.toLowerCase().includes(needle) ||
          r.user.email.toLowerCase().includes(needle)
      )
    : rows
  const shown = all ? hits : hits.slice(0, PAGE)
  return {
    shown,
    search:
      rows.length > LONG ? (
        <SectionContent>
          <Input
            type="search"
            aria-label="Search by name or email"
            placeholder={`Search ${rows.length} people by name or email…`}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {needle && hits.length === 0 && (
            <p className="mt-3 text-sm text-muted-foreground">
              Nobody matches "{q}".
            </p>
          )}
        </SectionContent>
      ) : null,
    more:
      hits.length > shown.length ? (
        <SectionContent>
          <Button variant="ghost" size="sm" onClick={() => setAll(true)}>
            Show all {hits.length}
          </Button>
        </SectionContent>
      ) : null,
  }
}
