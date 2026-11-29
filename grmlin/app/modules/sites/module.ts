import { IconWorldWww } from "@tabler/icons-react"

import { defineModule } from "~grmcore/modules/define"

export default defineModule({
  id: "sites",
  title: "Sites",
  description:
    "Public pages on subdomains: link-in-bio, vCard and profile, edited by each space.",
  nav: {
    space: [{ label: "Sites", icon: IconWorldWww, order: 40 }],
    // Studio → Sites (studio/index.tsx), after the core business pages.
    studio: [{ label: "Sites", icon: IconWorldWww }],
  },
  // Images in the editor (<UploadButton>).
  dependsOn: ["uploads"],
  // <slug>.<domain> requests come here (server/index.server.ts).
  subdomains: true,
  // Granted in grmlin.config.ts → roles, e.g. "site:publish" or "site:*".
  permissions: { site: ["create", "update", "delete", "publish"] },
})
