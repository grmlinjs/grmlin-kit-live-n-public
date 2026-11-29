import {
  BanIcon,
  EyeIcon,
  MoreHorizontalIcon,
  ShieldIcon,
  Trash2Icon,
} from "lucide-react"
import { useEffect } from "react"
import { useNavigation, useSubmit } from "react-router"
import { toast } from "sonner"

import { useConfirm } from "~ui/shared/shared-confirm-dialog"
import { Badge } from "~ui/primitives/badge"
import { Button } from "~ui/primitives/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~ui/primitives/dropdown-menu"
import { Section, SectionEmpty } from "~ui/shared/shared-section-card"
import { StatusBadge } from "~ui/shared/shared-status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~ui/primitives/table"
import { Pager } from "~/shell/shell-list-pager"
import { SearchField } from "~/shell/shell-list-search-field"
import { authClient, getSession } from "~/features/auth/auth-client"
import { StudioPage } from "~/features/studio/components/studio-page-layout"

import type { Route } from "./+types/studio-users-page"

const PAGE = 25

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const params = new URL(request.url).searchParams
  const q = params.get("q") ?? ""
  const page = Math.max(1, Number(params.get("page") ?? 1))
  const [{ data }, session] = await Promise.all([
    authClient().admin.listUsers({
      query: {
        limit: PAGE,
        offset: (page - 1) * PAGE,
        sortBy: "createdAt",
        sortDirection: "desc",
        // Emails are lowercase, so lowercase queries search email; "Ada" searches names.
        ...(q
          ? {
              searchValue: q,
              searchField: q === q.toLowerCase() ? "email" : "name",
              searchOperator: "contains",
            }
          : {}),
      },
    }),
    getSession(),
  ])
  return {
    users: data?.users ?? [],
    total: data?.total ?? 0,
    q,
    page,
    me: session?.user.id,
  }
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const form = await request.formData()
  const userId = String(form.get("userId"))
  const admin = authClient().admin
  switch (form.get("intent")) {
    case "impersonate": {
      const { error } = await admin.impersonateUser({ userId })
      if (error) return { error: error.message }
      // A full load so every area picks up the new session.
      window.location.assign("/space")
      return null
    }
    case "role": {
      const { error } = await admin.setRole({
        userId,
        role: String(form.get("role")) as "admin" | "user",
      })
      return error ? { error: error.message } : { ok: "Role updated" }
    }
    case "ban": {
      const { error } = await admin.banUser({
        userId,
        banReason: "Banned from Studio",
      })
      return error
        ? { error: error.message }
        : { ok: "User banned and signed out" }
    }
    case "unban": {
      const { error } = await admin.unbanUser({ userId })
      return error ? { error: error.message } : { ok: "User unbanned" }
    }
    case "delete": {
      // Same clean-up and checks as "Delete my account" (grmcore/server/privacy):
      // a blocked deletion answers with what to do first.
      const { error } = await admin.removeUser({ userId })
      return error ? { error: error.message } : { ok: "Account deleted" }
    }
  }
  return { error: "Unknown action" }
}

export default function StudioUsers({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { users, total, q, page, me } = loaderData
  const submit = useSubmit()
  const confirm = useConfirm()
  const navigation = useNavigation()

  useEffect(() => {
    if (actionData && "error" in actionData && actionData.error)
      toast.error(actionData.error)
    if (actionData && "ok" in actionData) toast.success(actionData.ok)
  }, [actionData])

  return (
    <StudioPage
      title="Users"
      description={`${total} account${total === 1 ? "" : "s"} on your platform.`}
    >
      <Section
        flush
        toolbar={<SearchField placeholder="Search by name or email…" />}
        footer={
          total > PAGE ? (
            <Pager page={page} pageSize={PAGE} total={total} />
          ) : undefined
        }
      >
        {users.length === 0 ? (
          <SectionEmpty
            title={q ? `No users match "${q}"` : "No users yet"}
            description={q ? "Try part of a name or an email." : undefined}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => {
                const role = (u as { role?: string }).role ?? "user"
                // "env": from ADMIN_EMAILS / ROOT_ADMIN_EMAIL, removed there.
                const fromEnv =
                  role === "admin" &&
                  (u as { adminSource?: string | null }).adminSource === "env"
                const banned = Boolean((u as { banned?: boolean }).banned)
                const isMe = u.id === me
                return (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-2 font-medium">
                        {u.name}
                        {isMe && (
                          <span className="font-normal text-muted-foreground">
                            (you)
                          </span>
                        )}
                        {role === "admin" && (
                          <Badge variant="secondary">
                            {fromEnv ? "Admin from ADMIN_EMAILS" : "Platform admin"}
                          </Badge>
                        )}
                      </div>
                      <div className="text-muted-foreground">{u.email}</div>
                    </TableCell>
                    <TableCell>
                      {banned ? (
                        <StatusBadge tone="red">Banned</StatusBadge>
                      ) : u.emailVerified ? (
                        <StatusBadge tone="green">Active</StatusBadge>
                      ) : (
                        <StatusBadge tone="orange">Unverified</StatusBadge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground tabular-nums">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={
                            isMe || banned || navigation.state !== "idle"
                          }
                          onClick={() =>
                            submit(
                              { intent: "impersonate", userId: u.id },
                              { method: "post" }
                            )
                          }
                        >
                          <EyeIcon /> Log in as
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`More for ${u.name}`}
                                disabled={isMe}
                              />
                            }
                          >
                            <MoreHorizontalIcon />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() =>
                                fromEnv
                                  ? confirm({
                                      title: "Remove them in ADMIN_EMAILS",
                                      description:
                                        "This admin comes from the ADMIN_EMAILS setting (or ROOT_ADMIN_EMAIL), so Studio can't remove them: the setting would make them admin again. Take their email out of the setting and redeploy. They stop being an admin at their next click.",
                                      confirmText: "Got it",
                                      cancelText: "Close",
                                    })
                                  : submit(
                                      {
                                        intent: "role",
                                        userId: u.id,
                                        role: role === "admin" ? "user" : "admin",
                                      },
                                      { method: "post" }
                                    )
                              }
                            >
                              <ShieldIcon />{" "}
                              {role === "admin" ? "Remove admin" : "Make admin"}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {banned ? (
                              <DropdownMenuItem
                                onClick={() =>
                                  submit(
                                    { intent: "unban", userId: u.id },
                                    { method: "post" }
                                  )
                                }
                              >
                                Unban
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={async () => {
                                  if (
                                    await confirm({
                                      title: `Ban ${u.name}?`,
                                      description:
                                        "They're signed out everywhere and can't sign in.",
                                      destructive: true,
                                      confirmText: "Ban",
                                    })
                                  ) {
                                    submit(
                                      { intent: "ban", userId: u.id },
                                      { method: "post" }
                                    )
                                  }
                                }}
                              >
                                <BanIcon /> Ban
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={async () => {
                                if (
                                  await confirm({
                                    title: `Delete ${u.name}'s account?`,
                                    description:
                                      "For a deletion request (GDPR). Their account goes for good, with the spaces only they use and those spaces' files. Spaces other people use stay. Can't be undone.",
                                    destructive: true,
                                    confirmText: "Delete account",
                                  })
                                ) {
                                  submit(
                                    { intent: "delete", userId: u.id },
                                    { method: "post" }
                                  )
                                }
                              }}
                            >
                              <Trash2Icon /> Delete account
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </Section>
    </StudioPage>
  )
}
