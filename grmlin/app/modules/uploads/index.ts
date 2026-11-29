// The uploads module's front door for browser code (docs.grmlin.org/modules §6).
//   import { UploadButton, uploadFile } from "~/modules/uploads"
export { UploadButton } from "./components/uploads-file-button"
export {
  UPLOAD_ACCEPT,
  uploadFile,
  uploadsEnabled,
  type UploadPurpose,
} from "./uploads-file-api"
