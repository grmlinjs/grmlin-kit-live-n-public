CREATE TABLE "space_slug" (
	"slug" text PRIMARY KEY NOT NULL,
	"space_id" text NOT NULL,
	"retired_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "subscription" RENAME COLUMN "organization_id" TO "space_id";--> statement-breakpoint
ALTER TABLE "subscription" DROP CONSTRAINT "subscription_organization_id_unique";--> statement-breakpoint
ALTER TABLE "subscription" DROP CONSTRAINT "subscription_organization_id_organization_id_fk";
--> statement-breakpoint
ALTER TABLE "site" DROP CONSTRAINT "site_organization_id_organization_id_fk";
--> statement-breakpoint
DROP INDEX "site_organization_id_idx";--> statement-breakpoint
-- Renamed by hand from drizzle-kit's add+drop, so existing sites keep their space.
ALTER TABLE "site" RENAME COLUMN "organization_id" TO "space_id";--> statement-breakpoint
ALTER TABLE "space_slug" ADD CONSTRAINT "space_slug_space_id_organization_id_fk" FOREIGN KEY ("space_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "space_slug_space_id_idx" ON "space_slug" USING btree ("space_id");--> statement-breakpoint
ALTER TABLE "subscription" ADD CONSTRAINT "subscription_space_id_organization_id_fk" FOREIGN KEY ("space_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "site" ADD CONSTRAINT "site_space_id_organization_id_fk" FOREIGN KEY ("space_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "site_space_id_idx" ON "site" USING btree ("space_id");--> statement-breakpoint
ALTER TABLE "subscription" ADD CONSTRAINT "subscription_space_id_unique" UNIQUE("space_id");