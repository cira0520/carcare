-- H6: short-lived single-use admin WebView bootstrap tickets (hashed only).
CREATE TABLE IF NOT EXISTS platform_admin_bootstrap_tickets (
  id uuid PRIMARY KEY,
  admin_id uuid NOT NULL REFERENCES platform_admins(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  locale varchar(5) NOT NULL DEFAULT 'en',
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS platform_admin_bootstrap_tickets_hash_uidx
  ON platform_admin_bootstrap_tickets (token_hash);

CREATE INDEX IF NOT EXISTS platform_admin_bootstrap_tickets_admin_idx
  ON platform_admin_bootstrap_tickets (admin_id);
