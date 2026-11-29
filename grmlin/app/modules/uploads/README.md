# uploads

Files go from the browser straight to your bucket (R2, S3, Tigris, MinIO…), never through the
server: the page asks `POST /api/spaces/<slug>/uploads` for a signed URL, `PUT`s the file there,
and keeps the public URL it gets back. On when the `STORAGE_*` variables are set.

```tsx
import { UploadButton, uploadFile } from "~/modules/uploads" // and dependsOn: ["uploads"]

;<UploadButton space={slug} onUploaded={(url) => setImage(url)} />
```

- **What may be uploaded:** `UPLOAD_RULES` in `api/space/index.ts` (types, max size, per
  purpose) and `UPLOAD_ACCEPT` in `upload.ts` (the browser's copy). The type and size are part of
  the signature, so the bucket rejects anything else.
- **Where files go:** `spaces/<space id>/<purpose>/<yyyy-mm>/<random>.<ext>`; users' file names
  never reach the bucket.
- **Core keeps the signing** (`grmcore/server/storage/storage.server.ts`), so a module that stores files
  for its own reasons (exports, generated PDFs) can use `presignUpload()` without this module.
- **Who may upload:** roles with `upload:create` (grmlin.config.ts → roles). Hide the button for
  the others: `can("upload:create") && <UploadButton …/>`.
- **Cleaning up:** when a record stops using a file, call
  `deleteSpaceFiles(spaceId, urls)` from `~/modules/uploads/server/index.server`. Only that
  space's own uploads are deleted, and a failure is logged, never thrown.
