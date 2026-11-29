// Every table the app owns, re-exported for Drizzle (queries + drizzle-kit).
// Add one file per domain (e.g. `event-types.ts`, `bookings.ts`) and export it here.
export * from "./auth"
export * from "./api-keys"
export * from "./audit"
export * from "./billing"
export * from "./spaces"
export * from "./system"
// Tables owned by modules (app/modules/<id>/schema.ts), on or off: a module
// switched off keeps its tables and data.
export * from "../../app/modules/schema.generated"
