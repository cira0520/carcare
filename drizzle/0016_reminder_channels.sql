-- Owner reminder channels + profile notification prefs

ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "phone" varchar(40);
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "preferred_reminder_channel" varchar(20) DEFAULT 'email' NOT NULL;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "notify_email" boolean DEFAULT true NOT NULL;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "notify_whatsapp" boolean DEFAULT false NOT NULL;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "notify_viber" boolean DEFAULT false NOT NULL;

ALTER TABLE "maintenance_reminders" ADD COLUMN IF NOT EXISTS "notify_email" boolean DEFAULT true NOT NULL;
ALTER TABLE "maintenance_reminders" ADD COLUMN IF NOT EXISTS "notify_whatsapp" boolean DEFAULT false NOT NULL;
ALTER TABLE "maintenance_reminders" ADD COLUMN IF NOT EXISTS "notify_viber" boolean DEFAULT false NOT NULL;
ALTER TABLE "maintenance_reminders" ADD COLUMN IF NOT EXISTS "last_notified_at" timestamptz;

UPDATE "maintenance_reminders"
SET "notify_email" = "email_enabled"
WHERE "notify_email" IS DISTINCT FROM "email_enabled";

UPDATE "maintenance_reminders"
SET "last_notified_at" = "last_email_sent_at"
WHERE "last_notified_at" IS NULL AND "last_email_sent_at" IS NOT NULL;
