-- Provider-independent subscriptions + idempotent billing webhook events
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider varchar(32) NOT NULL,
  provider_customer_id varchar(255),
  provider_subscription_id varchar(255),
  provider_order_id varchar(255),
  provider_product_id varchar(255),
  provider_variant_id varchar(255),
  plan_id varchar(40) NOT NULL,
  status varchar(32) NOT NULL DEFAULT 'inactive',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  canceled_at timestamptz,
  trial_start timestamptz,
  trial_end timestamptz,
  last_payment_at timestamptz,
  next_payment_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_provider_sub_uidx
  ON subscriptions (provider, provider_subscription_id)
  WHERE provider_subscription_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS subscriptions_user_id_idx ON subscriptions (user_id);
CREATE INDEX IF NOT EXISTS subscriptions_status_idx ON subscriptions (status);
CREATE INDEX IF NOT EXISTS subscriptions_provider_idx ON subscriptions (provider);

CREATE TABLE IF NOT EXISTS billing_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider varchar(32) NOT NULL,
  event_id varchar(255) NOT NULL,
  event_type varchar(120) NOT NULL,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  provider_subscription_id varchar(255),
  processing_status varchar(32) NOT NULL DEFAULT 'received',
  error_message text,
  payload_json text,
  created_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz
);

CREATE UNIQUE INDEX IF NOT EXISTS billing_events_provider_event_uidx
  ON billing_events (provider, event_id);

CREATE INDEX IF NOT EXISTS billing_events_user_id_idx ON billing_events (user_id);
