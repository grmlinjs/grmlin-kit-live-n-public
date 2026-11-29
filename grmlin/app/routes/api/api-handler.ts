// mode "ssr" only: mounts the /api router as a resource route.
// (In "spa" mode /api runs as functions; see grmcore/server/api/router.server.ts.)
import { handleApi } from "~grmcore/server/api/router.server"

// Not typed via ./+types: the route only exists in routes.ts when mode is "ssr".
export const loader = ({ request }: { request: Request }) => handleApi(request)
export const action = ({ request }: { request: Request }) => handleApi(request)
