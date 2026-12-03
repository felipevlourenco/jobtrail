DROP INDEX "applications_status_idx";--> statement-breakpoint
CREATE INDEX "applications_stage_id_idx" ON "applications" USING btree ("stage","id");