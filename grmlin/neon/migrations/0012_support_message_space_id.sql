-- Existing messages take their ticket's space, then the column is required.
ALTER TABLE "support_message" ADD COLUMN "space_id" text;--> statement-breakpoint
UPDATE "support_message" m SET "space_id" = t."space_id" FROM "support_ticket" t WHERE t."id" = m."ticket_id";--> statement-breakpoint
ALTER TABLE "support_message" ALTER COLUMN "space_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "support_message" ADD CONSTRAINT "support_message_space_id_organization_id_fk" FOREIGN KEY ("space_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "support_message_space_id_idx" ON "support_message" USING btree ("space_id");