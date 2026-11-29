// A ticket's messages, oldest first, and the reply box under them.
import { useState, type ReactNode } from "react"

import { Button } from "~ui/primitives/button"
import { attempt } from "~/lib/attempt"
import { Textarea } from "~ui/primitives/textarea"
import { cn } from "~ui/lib/utils"

import type { Message } from "../support-ticket-model"

export function Conversation({
  messages,
  /** Which side is "you" (right-aligned): the customer's or support's. */
  mine,
}: {
  messages: Message[]
  mine: "customer" | "staff"
}) {
  return (
    <ol className="flex flex-col gap-3">
      {messages.map((m) => {
        const own = (mine === "staff") === m.fromStaff
        return (
          <li
            key={m.id}
            className={cn(
              "max-w-[85%] rounded-lg px-4 py-3 shadow-2xs",
              own ? "self-end bg-muted" : "self-start bg-card"
            )}
          >
            <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-foreground">
                {m.authorName}
              </span>
              {m.fromStaff && <span>· Support</span>}
              <span>· {new Date(m.createdAt).toLocaleString()}</span>
            </div>
            <p className="text-sm whitespace-pre-wrap">{m.body}</p>
          </li>
        )
      })}
    </ol>
  )
}

export function ReplyBox({
  onSend,
  placeholder = "Write a reply…",
  extra,
  disabled,
}: {
  onSend: (body: string) => Promise<void>
  placeholder?: string
  /** Next to the send button (e.g. Studio's status picker). */
  extra?: ReactNode
  disabled?: boolean
}) {
  const [body, setBody] = useState("")
  const [busy, setBusy] = useState(false)
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!body.trim()) return
        setBusy(true)
        // Kept on failure, so nothing typed is lost; the toast says why.
        const sent = await attempt(async () => {
          await onSend(body)
          return true
        }, "Couldn't send the reply")
        if (sent) setBody("")
        setBusy(false)
      }}
    >
      <Textarea
        aria-label="Reply"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder}
        rows={4}
        disabled={disabled}
      />
      <div className="flex flex-wrap items-center justify-end gap-2">
        {extra}
        <Button type="submit" disabled={busy || disabled || !body.trim()}>
          Send reply
        </Button>
      </div>
    </form>
  )
}
