-- FAZA 14 — Communication Hub

ALTER TABLE "workshop_customers"
  ADD COLUMN IF NOT EXISTS "whatsapp_phone" varchar(40),
  ADD COLUMN IF NOT EXISTS "viber_phone" varchar(40),
  ADD COLUMN IF NOT EXISTS "preferred_channel" varchar(20) DEFAULT 'whatsapp',
  ADD COLUMN IF NOT EXISTS "allowed_channels_json" text DEFAULT '["whatsapp","email","viber","push","sms"]',
  ADD COLUMN IF NOT EXISTS "marketing_consent" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "transactional_consent" boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "consent_at" timestamptz,
  ADD COLUMN IF NOT EXISTS "unsubscribed_at" timestamptz,
  ADD COLUMN IF NOT EXISTS "locale" varchar(10) DEFAULT 'sr';

CREATE TABLE IF NOT EXISTS "workshop_comm_settings" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workshop_id" uuid NOT NULL REFERENCES "workshops"("id") ON DELETE cascade,
  "default_channel" varchar(20) NOT NULL DEFAULT 'whatsapp',
  "channel_priority_json" text NOT NULL DEFAULT '["whatsapp","email","viber","push","sms"]',
  "quiet_hours_start" varchar(5),
  "quiet_hours_end" varchar(5),
  "timezone" varchar(64) NOT NULL DEFAULT 'Europe/Belgrade',
  "signature" text,
  "logo_url" text,
  "display_name" varchar(160),
  "auto_replies_enabled" boolean NOT NULL DEFAULT false,
  "auto_replies_json" text,
  "enabled_triggers_json" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "workshop_comm_settings_workshop_uidx"
  ON "workshop_comm_settings" ("workshop_id");

CREATE TABLE IF NOT EXISTS "workshop_message_templates" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workshop_id" uuid NOT NULL REFERENCES "workshops"("id") ON DELETE cascade,
  "name" varchar(160) NOT NULL,
  "trigger_key" varchar(80),
  "channel" varchar(20),
  "subject" varchar(255),
  "body" text NOT NULL,
  "locale" varchar(10) NOT NULL DEFAULT 'sr',
  "is_system" boolean NOT NULL DEFAULT false,
  "archived_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "workshop_message_templates_workshop_idx"
  ON "workshop_message_templates" ("workshop_id");
CREATE INDEX IF NOT EXISTS "workshop_message_templates_trigger_idx"
  ON "workshop_message_templates" ("workshop_id", "trigger_key");

CREATE TABLE IF NOT EXISTS "workshop_messages" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workshop_id" uuid NOT NULL REFERENCES "workshops"("id") ON DELETE cascade,
  "customer_id" uuid REFERENCES "workshop_customers"("id") ON DELETE set null,
  "vehicle_id" uuid REFERENCES "workshop_vehicles"("id") ON DELETE set null,
  "work_order_id" uuid REFERENCES "workshop_work_orders"("id") ON DELETE set null,
  "template_id" uuid REFERENCES "workshop_message_templates"("id") ON DELETE set null,
  "trigger_key" varchar(80),
  "direction" varchar(10) NOT NULL DEFAULT 'outbound',
  "channel" varchar(20) NOT NULL,
  "requested_channel" varchar(20),
  "to_address" varchar(255),
  "subject" varchar(255),
  "body" text NOT NULL,
  "locale" varchar(10),
  "status" varchar(20) NOT NULL DEFAULT 'pending',
  "error" text,
  "provider" varchar(40),
  "provider_message_id" varchar(255),
  "scheduled_at" timestamptz,
  "sent_at" timestamptz,
  "delivered_at" timestamptz,
  "read_at" timestamptz,
  "actor_user_id" uuid REFERENCES "users"("id") ON DELETE set null,
  "batch_id" uuid,
  "is_marketing" boolean NOT NULL DEFAULT false,
  "meta_json" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "workshop_messages_workshop_idx"
  ON "workshop_messages" ("workshop_id");
CREATE INDEX IF NOT EXISTS "workshop_messages_status_idx"
  ON "workshop_messages" ("workshop_id", "status");
CREATE INDEX IF NOT EXISTS "workshop_messages_customer_idx"
  ON "workshop_messages" ("customer_id");
CREATE INDEX IF NOT EXISTS "workshop_messages_scheduled_idx"
  ON "workshop_messages" ("workshop_id", "scheduled_at");
CREATE INDEX IF NOT EXISTS "workshop_messages_batch_idx"
  ON "workshop_messages" ("batch_id");

CREATE TABLE IF NOT EXISTS "workshop_message_attempts" (
  "id" uuid PRIMARY KEY NOT NULL,
  "message_id" uuid NOT NULL REFERENCES "workshop_messages"("id") ON DELETE cascade,
  "channel" varchar(20) NOT NULL,
  "status" varchar(20) NOT NULL,
  "error" text,
  "provider" varchar(40),
  "provider_message_id" varchar(255),
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "workshop_message_attempts_message_idx"
  ON "workshop_message_attempts" ("message_id");
