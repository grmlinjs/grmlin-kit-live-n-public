// ============================================================
// Auth form actions (run in the browser, call /api/auth/* via Better Auth)
// ============================================================
// Route clientActions stay thin: `return signIn(await request.formData())`.
// Each validates with the shared Zod schema, calls Better Auth, and returns a
// FormResult for the form or a redirect.
// ============================================================

import { redirect } from "react-router"

import { authClient } from "~/features/auth/auth-client"
import { AFTER_LOGIN_PATH, LOGIN_PATH } from "~/features/auth/auth-guards"
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  profileSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  signupSchema,
  socialProviderSchema,
} from "~/features/auth/auth-schemas"
import { parseForm, type FormResult } from "~/lib/forms"
import { safeRedirect } from "~/lib/redirect"

type AuthError = { code?: string; message?: string; status?: number } | null

const fail = (
  error: AuthError,
  fallback: string,
  intent?: string
): FormResult => ({
  error: error?.message || fallback,
  code: error?.code,
  intent,
})

const verifyEmailUrl = (email: string) =>
  `/verify-email?${new URLSearchParams({ email })}`

/** The second sign-in step (authenticator code), then on to `redirectTo`. */
export const twoFactorPath = (redirectTo: string) =>
  `/login/two-factor?${new URLSearchParams({ redirectTo })}`

/** Step two: the authenticator (or a backup) code. */
export async function verifyTwoFactor(formData: FormData) {
  const code = String(formData.get("code") ?? "").replace(/\s+/g, "")
  const backup = formData.get("backup") === "on"
  const redirectTo = safeRedirect(String(formData.get("redirectTo") ?? ""))
  if (!code) return { error: "Enter the code." } satisfies FormResult
  const trustDevice = formData.get("trustDevice") === "on"
  const { error } = backup
    ? await authClient().twoFactor.verifyBackupCode({ code, trustDevice })
    : await authClient().twoFactor.verifyTotp({ code, trustDevice })
  if (error)
    return {
      error: backup
        ? "That backup code didn't work."
        : "That code didn't work. Try the next one.",
      code: error.code,
    } satisfies FormResult
  // A full load, so every area sees the finished sign-in.
  window.location.assign(redirectTo)
  return null
}

/** OAuth: Better Auth redirects the browser to the provider itself. */
export async function startSocialSignIn(
  formData: FormData
): Promise<FormResult | null> {
  const { data } = parseForm(socialProviderSchema, formData)
  if (!data) return { error: "Unknown sign-in provider." }
  const { error } = await authClient().signIn.social({
    provider: data.provider,
    callbackURL: safeRedirect(data.redirectTo),
    errorCallbackURL: LOGIN_PATH,
    // A new account made from an invitation goes back to that invitation.
    newUserCallbackURL: safeRedirect(data.redirectTo),
  })
  return error ? fail(error, "Could not start sign-in. Try again.") : null
}

export async function signIn(formData: FormData) {
  const { data, fieldErrors } = parseForm(loginSchema, formData)
  if (!data) return { fieldErrors } satisfies FormResult
  const redirectTo = safeRedirect(data.redirectTo)
  const { data: signedIn, error } = await authClient().signIn.email({
    email: data.email,
    password: data.password,
    rememberMe: true,
    // Used by the fresh verification link if the email isn't verified yet.
    callbackURL: redirectTo,
  })
  // Two-factor sign-in is on: the password was right, now the code.
  if (signedIn && "twoFactorRedirect" in signedIn && signedIn.twoFactorRedirect)
    return redirect(twoFactorPath(redirectTo))
  if (error?.code === "EMAIL_NOT_VERIFIED") {
    // Better Auth has just sent a new link (emailVerification.sendOnSignIn).
    return {
      error: "Please verify your email first — we've sent you a new link.",
      code: error.code,
    } satisfies FormResult
  }
  if (error?.code === "INVALID_EMAIL_OR_PASSWORD") {
    return {
      error: "Incorrect email or password.",
      code: error.code,
    } satisfies FormResult
  }
  if (error) return fail(error, "Could not sign in. Try again.")
  return redirect(redirectTo)
}

// With sign-ups closed the server still takes invited people; anyone else
// gets the same "check your email" answer and no account
// (auth.server.ts → mayCreateAccount).
export async function signUp(formData: FormData) {
  const { data, fieldErrors } = parseForm(signupSchema, formData)
  if (!data) return { fieldErrors } satisfies FormResult
  const { error } = await authClient().signUp.email({
    name: data.name,
    email: data.email,
    password: data.password,
    // Where the verification link lands (signed in, via autoSignInAfterVerification),
    // e.g. back to an invitation they're accepting.
    callbackURL: safeRedirect(data.redirectTo, AFTER_LOGIN_PATH),
  })
  // An existing address gets the same answer as a new one, so sign-up
  // can't be used to discover who has an account.
  if (error && !error.code?.startsWith("USER_ALREADY_EXISTS")) {
    return fail(error, "Could not create your account. Try again.")
  }
  return redirect(verifyEmailUrl(data.email))
}

export async function resendVerification(formData: FormData) {
  const { data, fieldErrors } = parseForm(resendVerificationSchema, formData)
  if (!data) return { fieldErrors } satisfies FormResult
  // Result ignored on purpose: same answer whether or not the account exists.
  await authClient().sendVerificationEmail({
    email: data.email,
    callbackURL: AFTER_LOGIN_PATH,
  })
  return {
    success: "If that address needs verifying, a new link is on its way.",
  } satisfies FormResult
}

export async function requestPasswordReset(formData: FormData) {
  const { data, fieldErrors } = parseForm(forgotPasswordSchema, formData)
  if (!data) return { fieldErrors } satisfies FormResult
  await authClient().requestPasswordReset({
    email: data.email,
    redirectTo: "/reset-password",
  })
  return {
    success:
      "If an account exists for that email, we've sent a link to reset your password.",
  } satisfies FormResult
}

export async function resetPassword(formData: FormData) {
  const { data, fieldErrors } = parseForm(resetPasswordSchema, formData)
  if (!data) return { fieldErrors } satisfies FormResult
  const { error } = await authClient().resetPassword({
    token: data.token,
    newPassword: data.password,
  })
  if (error?.code === "INVALID_TOKEN") {
    return {
      error: "This reset link is invalid or has expired. Request a new one.",
      code: error.code,
    } satisfies FormResult
  }
  if (error) return fail(error, "Could not reset your password. Try again.")
  return redirect(`${LOGIN_PATH}?reset=1`)
}

export async function signOut() {
  await authClient().signOut()
  // A full load, not a client-side redirect: nothing the last person's pages
  // loaded stays in memory for whoever uses this browser next.
  window.location.assign("/")
  return null
}

// ── Account settings (signed in) ─────────────────────────────

export async function updateProfile(formData: FormData) {
  const intent = "profile"
  const { data, fieldErrors } = parseForm(profileSchema, formData)
  if (!data) return { fieldErrors, intent } satisfies FormResult
  const { error } = await authClient().updateUser({ name: data.name })
  if (error) return fail(error, "Could not save your profile.", intent)
  // The session cookie caches the user for a few minutes; refresh it so the
  // new name shows everywhere straight away.
  await authClient().getSession({ query: { disableCookieCache: true } })
  return { success: "Profile updated.", intent } satisfies FormResult
}

export async function changePassword(formData: FormData) {
  const intent = "password"
  const { data, fieldErrors } = parseForm(changePasswordSchema, formData)
  if (!data) return { fieldErrors, intent } satisfies FormResult
  const { error } = await authClient().changePassword({
    currentPassword: data.currentPassword,
    newPassword: data.password,
    revokeOtherSessions: true,
  })
  if (error?.code === "INVALID_PASSWORD") {
    return {
      error: "Your current password is incorrect.",
      code: error.code,
      intent,
    } satisfies FormResult
  }
  if (error) return fail(error, "Could not change your password.", intent)
  return {
    success: "Password changed. Other devices were signed out.",
    intent,
  } satisfies FormResult
}

export async function signOutOtherSessions() {
  const intent = "sessions"
  const { error } = await authClient().revokeOtherSessions()
  if (error) return fail(error, "Could not sign out other devices.", intent)
  return {
    success: "Signed out of all other devices.",
    intent,
  } satisfies FormResult
}
