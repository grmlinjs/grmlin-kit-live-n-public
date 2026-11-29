import { defineModule } from "~grmcore/modules/define"

export default defineModule({
  id: "uploads",
  title: "Uploads",
  description:
    "Files straight to any S3-compatible bucket (R2, S3, Tigris…) with signed URLs. <UploadButton> and uploadFile() for other modules.",
  // Granted in grmlin.config.ts → roles ("upload:create").
  permissions: { upload: ["create"] },
})
