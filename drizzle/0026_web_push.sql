-- Web Push subscriptions, in-app notification center, dedupe keys,
-- and push preference columns on users / maintenance_reminders.

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  endpoint text NOT NULL,
  p256dh text NOT NULL,
  auth text NOT NULL,
  user_agent text,
  device_type varchar(40),
  browser varchar(40),
  locale varchar(5),
  is_active boolean NOT NULL DEFAULT true,
  last_used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS push_subscriptions_endpoint_uidx
  ON push_subscriptions (endpoint);
CREATE INDEX IF NOT EXISTS push_subscriptions_user_id_idx
  ON push_subscriptions (user_id);
CREATE INDEX IF NOT EXISTS push_subscriptions_active_idx
  ON push_subscriptions (is_active);

CREATE TABLE IF NOT EXISTS user_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type varchar(60) NOT NULL,
  title varchar(200) NOT NULL,
  body text NOT NULL,
  url varchar(500),
  metadata jsonb,
  push_sent boolean NOT NULL DEFAULT false,
  email_sent boolean NOT NULL DEFAULT false,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS user_notifications_user_id_idx
  ON user_notifications (user_id);
CREATE INDEX IF NOT EXISTS user_notifications_created_at_idx
  ON user_notifications (created_at);
CREATE INDEX IF NOT EXISTS user_notifications_unread_idx
  ON user_notifications (user_id, read_at);

CREATE TABLE IF NOT EXISTS notification_dedupe (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dedupe_key varchar(255) NOT NULL,
  notification_id uuid REFERENCES user_notifications(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS notification_dedupe_user_key_uidx
  ON notification_dedupe (user_id, dedupe_key);

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS notify_push boolean NOT NULL DEFAULT true;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS push_preferences jsonb;

ALTER TABLE maintenance_reminders
  ADD COLUMN IF NOT EXISTS notify_push boolean NOT NULL DEFAULT true;
