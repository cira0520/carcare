-- AI Car Assistant: user plans, monthly usage quotas, conversations

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "plan" varchar(20) DEFAULT 'free' NOT NULL;

CREATE TABLE IF NOT EXISTS "ai_usage_months" (
  "id" uuid PRIMARY KEY NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "year_month" varchar(7) NOT NULL,
  "used_count" integer DEFAULT 0 NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "ai_usage_months_user_ym_uidx"
  ON "ai_usage_months" ("user_id", "year_month");

CREATE TABLE IF NOT EXISTS "ai_conversations" (
  "id" uuid PRIMARY KEY NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE cascade,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "ai_conversations_user_vehicle_uidx"
  ON "ai_conversations" ("user_id", "vehicle_id");

CREATE INDEX IF NOT EXISTS "ai_conversations_vehicle_id_idx"
  ON "ai_conversations" ("vehicle_id");

CREATE TABLE IF NOT EXISTS "ai_messages" (
  "id" uuid PRIMARY KEY NOT NULL,
  "conversation_id" uuid NOT NULL REFERENCES "ai_conversations"("id") ON DELETE cascade,
  "role" varchar(20) NOT NULL,
  "content" text NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "ai_messages_conversation_id_idx"
  ON "ai_messages" ("conversation_id");
