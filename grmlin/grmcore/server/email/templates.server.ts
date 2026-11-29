import { siteConfig } from "~/config/site"

import type { Email } from "~grmcore/server/email/email.server"

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** A simple branded email: heading, a paragraph, one button. Modules use it too. */
export function actionEmail(opts: {
  to: string
  subject: string
  heading: string
  body: string
  cta: string
  url: string
  footnote: string
}): Email {
  const html = `<!doctype html>
<html><body style="margin:0;background:#f4f4f5;font-family:ui-sans-serif,system-ui,sans-serif;color:#18181b">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#fff;border-radius:12px;padding:32px">
        <tr><td>
          <p style="margin:0 0 24px;font-weight:600">${escape(siteConfig.name)}</p>
          <h1 style="margin:0 0 12px;font-size:20px">${escape(opts.heading)}</h1>
          <p style="margin:0 0 24px;line-height:1.5;color:#52525b">${escape(opts.body)}</p>
          <a href="${escape(opts.url)}" style="display:inline-block;background:#18181b;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-size:14px">${escape(opts.cta)}</a>
          <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#a1a1aa">${escape(opts.footnote)}<br/>${escape(opts.url)}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`
  const text = `${opts.heading}\n\n${opts.body}\n\n${opts.cta}: ${opts.url}\n\n${opts.footnote}`
  return { to: opts.to, subject: opts.subject, html, text }
}

export const verifyEmailTemplate = (to: string, url: string) =>
  actionEmail({
    to,
    url,
    subject: `Verify your email for ${siteConfig.name}`,
    heading: "Confirm your email address",
    body: "Click the button below to verify your email and finish setting up your account.",
    cta: "Verify email",
    footnote: "If you didn't create an account, you can ignore this email.",
  })

export const resetPasswordTemplate = (to: string, url: string) =>
  actionEmail({
    to,
    url,
    subject: `Reset your ${siteConfig.name} password`,
    heading: "Reset your password",
    body: "We received a request to reset your password. This link expires in one hour.",
    cta: "Choose a new password",
    footnote:
      "If you didn't ask for this, you can ignore this email — your password won't change.",
  })

export const invitationTemplate = (
  to: string,
  url: string,
  workspace: string,
  inviter: string,
  asClient: boolean
) =>
  actionEmail({
    to,
    url,
    subject: asClient
      ? `${workspace} invited you to their portal`
      : `Join ${workspace} on ${siteConfig.name}`,
    heading: asClient
      ? `You've been invited to ${workspace}'s portal`
      : `${inviter} invited you to ${workspace}`,
    body: asClient
      ? `${inviter} has given you access to ${workspace}'s client portal. Accept to create your login.`
      : `You've been invited to collaborate in the ${workspace} space.`,
    cta: "Accept invitation",
    footnote: "If you weren't expecting this, you can ignore this email.",
  })

/** "Delete my account": the link that confirms it (Better Auth, valid one day). */
export const deleteAccountTemplate = (to: string, url: string) =>
  actionEmail({
    to,
    url,
    subject: `Confirm deleting your ${siteConfig.name} account`,
    heading: "Delete your account?",
    body: `You asked to delete your ${siteConfig.name} account. Open this link in the browser you're signed in with, and your account, and the spaces only you use, are deleted for good. This can't be undone.`,
    cta: "Delete my account",
    footnote:
      "The link works for one day. If you didn't ask for this, ignore this email and change your password: nothing is deleted.",
  })
