ALTER TABLE "applications" ALTER COLUMN "applied_at" SET DEFAULT now();--> statement-breakpoint
UPDATE "applications" SET "applied_at" = "created_at" WHERE "applied_at" IS NULL;--> statement-breakpoint
ALTER TABLE "applications" ALTER COLUMN "applied_at" SET NOT NULL;
