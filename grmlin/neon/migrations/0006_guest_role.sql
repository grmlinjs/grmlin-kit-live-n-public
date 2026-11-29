-- Outside people are "guest"s now (grmlin.config.ts → roles), not "client"s.
UPDATE "member" SET "role" = 'guest' WHERE "role" = 'client';--> statement-breakpoint
UPDATE "invitation" SET "role" = 'guest' WHERE "role" = 'client';
