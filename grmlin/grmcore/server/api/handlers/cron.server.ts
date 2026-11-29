// POST /api/cron/<job> with `Authorization: Bearer $CRON_SECRET`.
// For external schedulers (GitHub Actions, cron-job.org, a VPS crontab) and
// for running a job by hand in production. Off until CRON_SECRET is set.
import { createHash, timingSafeEqual } from "node:crypto"

import { runCronJob } from "~grmcore/server/cron/run.server"
import { env } from "~grmcore/server/env.server"

/** Constant-time, and the length of the secret doesn't leak (both are hashed). */
const sha256 = (s: string) => createHash("sha256").update(s).digest()
const safeEqual = (a: string, b: string) =>
  timingSafeEqual(sha256(a), sha256(b))

export async function cronHandler(request: Request) {
  const secret = env().CRON_SECRET
  if (!secret || secret.length < 16)
    return Response.json(
      { error: "Set CRON_SECRET (16+ characters) to call jobs over HTTP" },
      { status: 404 }
    )
  const given = request.headers.get("authorization")?.replace(/^Bearer /, "")
  if (!given || !safeEqual(given, secret))
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  const name = new URL(request.url).pathname.split("/").pop() ?? ""
  const result = await runCronJob(name, "http")
  return Response.json(result, { status: result.ok ? 200 : 500 })
}
