import { redirect } from "react-router"

import { signOut } from "~/features/auth/auth-actions"

// POST only (the user menu submits a form here); visiting /logout just goes home.
export const clientAction = () => signOut()
export const clientLoader = () => redirect("/")

export default function Logout() {
  return null
}
