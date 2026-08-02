-- B2B Workshop Portal (FAZA 13.1)

CREATE TABLE IF NOT EXISTS "workshops" (
  "id" uuid PRIMARY KEY NOT NULL,
  "slug" varchar(80) NOT NULL,
  "name" varchar(160) NOT NULL,
  "type" varchar(40) NOT NULL DEFAULT 'auto_service',
  "specializations" text,
  "logo_url" text,
  "tax_id" varchar(40),
  "company_number" varchar(40),
  "address" varchar(255),
  "city" varchar(120),
  "country" varchar(80),
  "phone" varchar(40),
  "email" varchar(255),
  "website" varchar(255),
  "hours_json" text,
  "description" text,
  "employee_count" integer,
  "plan" varchar(40) NOT NULL DEFAULT 'starter',
  "stripe_customer_id" varchar(255),
  "stripe_subscription_id" varchar(255),
  "stripe_subscription_status" varchar(40),
  "ai_used_month" varchar(7),
  "ai_used_count" integer NOT NULL DEFAULT 0,
  "archived_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "workshops_slug_uidx" ON "workshops" ("slug");
CREATE INDEX IF NOT EXISTS "workshops_plan_idx" ON "workshops" ("plan");

CREATE TABLE IF NOT EXISTS "workshop_members" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workshop_id" uuid NOT NULL REFERENCES "workshops"("id") ON DELETE cascade,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "role" varchar(40) NOT NULL DEFAULT 'mechanic',
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "workshop_members_workshop_user_uidx"
  ON "workshop_members" ("workshop_id", "user_id");
CREATE INDEX IF NOT EXISTS "workshop_members_user_id_idx" ON "workshop_members" ("user_id");

CREATE TABLE IF NOT EXISTS "workshop_customers" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workshop_id" uuid NOT NULL REFERENCES "workshops"("id") ON DELETE cascade,
  "first_name" varchar(80) NOT NULL,
  "last_name" varchar(80) NOT NULL,
  "phone" varchar(40),
  "email" varchar(255),
  "address" varchar(255),
  "notes" text,
  "status" varchar(40) NOT NULL DEFAULT 'active',
  "last_visit_at" date,
  "total_spent" numeric(12, 2) NOT NULL DEFAULT '0',
  "archived_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "workshop_customers_workshop_id_idx"
  ON "workshop_customers" ("workshop_id");
CREATE INDEX IF NOT EXISTS "workshop_customers_phone_idx"
  ON "workshop_customers" ("workshop_id", "phone");

CREATE TABLE IF NOT EXISTS "workshop_vehicles" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workshop_id" uuid NOT NULL REFERENCES "workshops"("id") ON DELETE cascade,
  "customer_id" uuid NOT NULL REFERENCES "workshop_customers"("id") ON DELETE cascade,
  "make" varchar(80) NOT NULL,
  "model" varchar(80) NOT NULL,
  "year" integer NOT NULL,
  "engine" varchar(120),
  "fuel" varchar(32) NOT NULL DEFAULT 'petrol',
  "transmission" varchar(32) NOT NULL DEFAULT 'manual',
  "vin" varchar(32),
  "plate" varchar(32),
  "current_km" integer NOT NULL DEFAULT 0,
  "color" varchar(40),
  "notes" text,
  "linked_vehicle_id" uuid,
  "archived_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "workshop_vehicles_workshop_id_idx"
  ON "workshop_vehicles" ("workshop_id");
CREATE INDEX IF NOT EXISTS "workshop_vehicles_customer_id_idx"
  ON "workshop_vehicles" ("customer_id");
CREATE INDEX IF NOT EXISTS "workshop_vehicles_vin_idx"
  ON "workshop_vehicles" ("workshop_id", "vin");
CREATE INDEX IF NOT EXISTS "workshop_vehicles_plate_idx"
  ON "workshop_vehicles" ("workshop_id", "plate");

CREATE TABLE IF NOT EXISTS "workshop_work_orders" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workshop_id" uuid NOT NULL REFERENCES "workshops"("id") ON DELETE cascade,
  "number" varchar(40) NOT NULL,
  "customer_id" uuid NOT NULL REFERENCES "workshop_customers"("id") ON DELETE cascade,
  "vehicle_id" uuid NOT NULL REFERENCES "workshop_vehicles"("id") ON DELETE cascade,
  "problem" text NOT NULL,
  "priority" varchar(20) NOT NULL DEFAULT 'medium',
  "status" varchar(40) NOT NULL DEFAULT 'scheduled',
  "assigned_member_id" uuid REFERENCES "workshop_members"("id") ON DELETE set null,
  "scheduled_at" timestamptz,
  "estimated_hours" numeric(6, 2),
  "notes" text,
  "archived_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "workshop_work_orders_workshop_number_uidx"
  ON "workshop_work_orders" ("workshop_id", "number");
CREATE INDEX IF NOT EXISTS "workshop_work_orders_workshop_status_idx"
  ON "workshop_work_orders" ("workshop_id", "status");
CREATE INDEX IF NOT EXISTS "workshop_work_orders_scheduled_idx"
  ON "workshop_work_orders" ("workshop_id", "scheduled_at");

CREATE TABLE IF NOT EXISTS "workshop_service_records" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workshop_id" uuid NOT NULL REFERENCES "workshops"("id") ON DELETE cascade,
  "work_order_id" uuid REFERENCES "workshop_work_orders"("id") ON DELETE set null,
  "customer_id" uuid NOT NULL REFERENCES "workshop_customers"("id") ON DELETE cascade,
  "vehicle_id" uuid NOT NULL REFERENCES "workshop_vehicles"("id") ON DELETE cascade,
  "served_at" date NOT NULL,
  "odometer_km" integer,
  "diagnosis" text,
  "work_done" text,
  "parts_json" text,
  "photo_urls_json" text,
  "labor_cost" numeric(12, 2) NOT NULL DEFAULT '0',
  "parts_cost" numeric(12, 2) NOT NULL DEFAULT '0',
  "total_cost" numeric(12, 2) NOT NULL DEFAULT '0',
  "currency" varchar(3) NOT NULL DEFAULT 'EUR',
  "mechanic_member_id" uuid REFERENCES "workshop_members"("id") ON DELETE set null,
  "notes" text,
  "share_token" varchar(40),
  "archived_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "workshop_service_records_workshop_id_idx"
  ON "workshop_service_records" ("workshop_id");
CREATE INDEX IF NOT EXISTS "workshop_service_records_vehicle_id_idx"
  ON "workshop_service_records" ("vehicle_id");
CREATE UNIQUE INDEX IF NOT EXISTS "workshop_service_records_share_token_uidx"
  ON "workshop_service_records" ("share_token");

CREATE TABLE IF NOT EXISTS "workshop_media" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workshop_id" uuid NOT NULL REFERENCES "workshops"("id") ON DELETE cascade,
  "kind" varchar(20) NOT NULL DEFAULT 'photo',
  "url" text NOT NULL,
  "caption" varchar(160),
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "workshop_media_workshop_id_idx"
  ON "workshop_media" ("workshop_id");

CREATE TABLE IF NOT EXISTS "workshop_audit_logs" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workshop_id" uuid NOT NULL REFERENCES "workshops"("id") ON DELETE cascade,
  "actor_user_id" uuid REFERENCES "users"("id") ON DELETE set null,
  "action" varchar(80) NOT NULL,
  "entity_type" varchar(40),
  "entity_id" varchar(80),
  "meta_json" text,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "workshop_audit_logs_workshop_id_idx"
  ON "workshop_audit_logs" ("workshop_id");

CREATE TABLE IF NOT EXISTS "workshop_reviews" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workshop_id" uuid NOT NULL REFERENCES "workshops"("id") ON DELETE cascade,
  "author_name" varchar(120) NOT NULL,
  "rating" integer NOT NULL,
  "comment" text,
  "published" boolean NOT NULL DEFAULT true,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "workshop_reviews_workshop_id_idx"
  ON "workshop_reviews" ("workshop_id");
