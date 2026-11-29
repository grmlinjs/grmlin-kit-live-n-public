// mode "spa" on Netlify: the whole /api router as one function.
// Built by `bun run build` into build/functions/ (see grmcore/build.ts).
import { handleApi } from "~grmcore/server/api/router.server"

export default (request: Request) => handleApi(request)

// The scheduled functions (build/functions/cron-*.mjs) import the runner from here.
export { runCronJob } from "~grmcore/server/cron/run.server"

export const config = { path: "/api/*" }
