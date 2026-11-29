// GET /api/studio/sites → every site on the platform, newest first, with its space.
import { adminHandler } from "~grmcore/server/auth/session.server"

import { allSites } from "../../server/sites-studio.server"

export const GET = adminHandler(async () => Response.json(await allSites()))
