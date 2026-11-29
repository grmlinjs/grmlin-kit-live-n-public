CREATE TABLE "waitlist_entry" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"token" text NOT NULL,
	"source" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"confirmed_at" timestamp,
	"invited_at" timestamp,
	CONSTRAINT "waitlist_entry_email_unique" UNIQUE("email"),
	CONSTRAINT "waitlist_entry_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE INDEX "waitlist_entry_created_at_idx" ON "waitlist_entry" USING btree ("created_at","id");