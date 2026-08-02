-- Stripe billing fields on users

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "stripe_customer_id" varchar(255);

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "stripe_subscription_id" varchar(255);

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "stripe_subscription_status" varchar(40);

CREATE UNIQUE INDEX IF NOT EXISTS "users_stripe_customer_id_uidx"
  ON "users" ("stripe_customer_id");
