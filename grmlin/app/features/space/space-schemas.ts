import { z } from "zod"

import { spaceSlugProblem } from "~grmcore/spaces"

export const workspaceSchema = z.object({
  name: z.string().trim().min(2, "Use at least 2 characters").max(60),
  // The same rule the server enforces (grmcore/spaces.ts).
  slug: z
    .string()
    .trim()
    .superRefine((slug, ctx) => {
      const problem = spaceSlugProblem(slug)
      if (problem) ctx.addIssue({ code: "custom", message: problem })
    }),
})

export const inviteSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  // A role from grmlin.config.ts → roles; the server checks it again.
  role: z.string().min(1),
})
