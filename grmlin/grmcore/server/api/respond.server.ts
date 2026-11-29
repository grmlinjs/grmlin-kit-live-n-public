// ============================================================
// Small helpers every /api handler uses (core's and the modules')
// ============================================================
//   return json(rows)                       200
//   return json(row, 201)
//   return notFound()                       404 { error: "Not found" }
//   const body = await readBody(request, schema)
//   if (body instanceof Response) return body   // 400 with the first problem
//   catch (e) { if (isUniqueViolation(e)) return badRequest("Taken", { field }) }
//
// Errors are always `{ error: string, ...extra }`, which is what the browser's
// api() (app/lib/api.ts) shows.
// ============================================================
import type { z } from "zod"

export const json = (data: unknown, status = 200) =>
  Response.json(data, { status })

export const notFound = (error = "Not found") => json({ error }, 404)

export const badRequest = (error: string, extra?: Record<string, unknown>) =>
  json({ error, ...extra }, 400)

/** The JSON body checked against `schema`, or a 400 to return as-is. */
export async function readBody<S extends z.ZodType>(
  request: Request,
  schema: S
): Promise<z.infer<S> | Response> {
  const raw = await request.json().catch(() => undefined)
  if (raw === undefined) return badRequest("Send a JSON body")
  const parsed = schema.safeParse(raw)
  if (parsed.success) return parsed.data
  const issue = parsed.error.issues[0]
  return badRequest(issue?.message ?? "Invalid input", {
    ...(issue?.path.length ? { field: issue.path.join(".") } : {}),
  })
}

/** Postgres refused a duplicate (a unique index): two requests raced for it. */
export function isUniqueViolation(error: unknown): boolean {
  for (
    let e = error;
    e && typeof e === "object";
    e = (e as { cause?: unknown }).cause
  )
    if ((e as { code?: unknown }).code === "23505") return true
  return false
}
