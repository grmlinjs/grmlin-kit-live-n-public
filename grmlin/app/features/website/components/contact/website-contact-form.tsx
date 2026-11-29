// ============================================================
// <ContactForm />: works on a fully static site
// ============================================================
// Posts to Formspree (grmlin.config → integrations.forms = "formspree" and
// PUBLIC_FORMSPREE_FORM_ID). Without a form id it degrades to a mailto link,
// so the page never ships a broken form.
// ============================================================

import {
  CircleAlertIcon,
  CircleCheckIcon,
  LoaderCircleIcon,
  MailIcon,
} from "lucide-react"
import { useState, type FormEvent } from "react"

import { Alert, AlertDescription } from "~ui/primitives/alert"
import { Button } from "~ui/primitives/button"
import { Checkbox } from "~ui/primitives/checkbox"
import { Field, FieldGroup, FieldLabel } from "~ui/primitives/field"
import { Input } from "~ui/primitives/input"
import { Textarea } from "~ui/primitives/textarea"
import { publicConfig } from "~/config/public"
import { siteConfig } from "~/config/site"

type Status = "idle" | "sending" | "sent" | "error"

export function ContactForm({
  subject = "New website enquiry",
}: {
  subject?: string
}) {
  const formspree = publicConfig.integrations.formspree
  const [status, setStatus] = useState<Status>("idle")

  if (!formspree) {
    return (
      <Button
        render={<a href={`mailto:${siteConfig.email}`} />}
        nativeButton={false}
        variant="outline"
      >
        <MailIcon />
        Email {siteConfig.email}
      </Button>
    )
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setStatus("sending")
    try {
      const res = await fetch(`https://formspree.io/f/${formspree!.formId}`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      })
      if (!res.ok) throw new Error(String(res.status))
      form.reset()
      setStatus("sent")
    } catch {
      setStatus("error")
    }
  }

  if (status === "sent") {
    return (
      <Alert>
        <CircleCheckIcon />
        <AlertDescription>
          Thanks! Your message is on its way. We'll get back to you soon.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-6">
      <input type="hidden" name="_subject" value={subject} />
      {/* Honeypot: bots fill it, Formspree drops those submissions. */}
      <input
        type="text"
        name="_gotcha"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="contact-name">Full name *</FieldLabel>
          <Input
            id="contact-name"
            name="name"
            required
            placeholder="First and last name"
            autoComplete="name"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="contact-email">Email address *</FieldLabel>
          <Input
            id="contact-email"
            name="email"
            type="email"
            required
            placeholder="me@company.com"
            autoComplete="email"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="contact-company">Company name</FieldLabel>
          <Input
            id="contact-company"
            name="company"
            placeholder="Company name"
            autoComplete="organization"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="contact-message">Your message *</FieldLabel>
          <Textarea
            id="contact-message"
            name="message"
            required
            placeholder="Write your message"
            className="min-h-32 resize-none"
          />
        </Field>
        <Field orientation="horizontal">
          <Checkbox id="contact-agree" name="agree" value="yes" required />
          <FieldLabel htmlFor="contact-agree" className="font-normal">
            I agree to the terms and conditions
          </FieldLabel>
        </Field>
      </FieldGroup>
      {status === "error" && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertDescription>
            Something went wrong. Please try again, or email us at{" "}
            {siteConfig.email}.
          </AlertDescription>
        </Alert>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" && (
            <LoaderCircleIcon className="animate-spin" />
          )}
          {status === "sending" ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  )
}
