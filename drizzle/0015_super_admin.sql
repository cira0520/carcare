-- FAZA 15: Super Admin Panel
-- Platform admins (separate from end users), audit, support, CMS stubs.
-- Also extends users with account status / country / activity.

ALTER TABLE users ADD COLUMN IF NOT EXISTS status varchar(20) NOT NULL DEFAULT 'active';
ALTER TABLE users ADD COLUMN IF NOT EXISTS country varchar(2);
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_active_at timestamptz;
ALTER TABLE users ADD COLUMN IF NOT EXISTS deleted_at timestamptz;

CREATE TABLE IF NOT EXISTS platform_admins (
  id uuid PRIMARY KEY,
  email varchar(255) NOT NULL,
  password_hash text NOT NULL,
  name varchar(120),
  role varchar(40) NOT NULL DEFAULT 'super_admin',
  totp_secret text,
  totp_enabled boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS platform_admins_email_uidx ON platform_admins (email);

CREATE TABLE IF NOT EXISTS platform_admin_sessions (
  id uuid PRIMARY KEY,
  admin_id uuid NOT NULL REFERENCES platform_admins(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  ip varchar(64),
  user_agent text,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS platform_admin_sessions_admin_idx ON platform_admin_sessions (admin_id);
CREATE INDEX IF NOT EXISTS platform_admin_sessions_token_idx ON platform_admin_sessions (token_hash);

CREATE TABLE IF NOT EXISTS platform_admin_login_attempts (
  id uuid PRIMARY KEY,
  email varchar(255) NOT NULL,
  ip varchar(64) NOT NULL,
  success boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS platform_admin_login_attempts_email_idx
  ON platform_admin_login_attempts (email, created_at);
CREATE INDEX IF NOT EXISTS platform_admin_login_attempts_ip_idx
  ON platform_admin_login_attempts (ip, created_at);

CREATE TABLE IF NOT EXISTS platform_audit_logs (
  id uuid PRIMARY KEY,
  admin_id uuid REFERENCES platform_admins(id) ON DELETE SET NULL,
  action varchar(80) NOT NULL,
  entity_type varchar(60),
  entity_id varchar(80),
  meta_json text,
  ip varchar(64),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS platform_audit_logs_created_idx ON platform_audit_logs (created_at);
CREATE INDEX IF NOT EXISTS platform_audit_logs_admin_idx ON platform_audit_logs (admin_id);

CREATE TABLE IF NOT EXISTS support_tickets (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  workshop_id uuid,
  created_by_admin_id uuid REFERENCES platform_admins(id) ON DELETE SET NULL,
  subject varchar(200) NOT NULL,
  category varchar(40) NOT NULL DEFAULT 'general',
  status varchar(20) NOT NULL DEFAULT 'open',
  priority varchar(20) NOT NULL DEFAULT 'normal',
  requester_email varchar(255),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz
);

CREATE INDEX IF NOT EXISTS support_tickets_status_idx ON support_tickets (status);
CREATE INDEX IF NOT EXISTS support_tickets_created_idx ON support_tickets (created_at);

CREATE TABLE IF NOT EXISTS support_ticket_messages (
  id uuid PRIMARY KEY,
  ticket_id uuid NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  author_type varchar(20) NOT NULL,
  author_id uuid,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS support_ticket_messages_ticket_idx
  ON support_ticket_messages (ticket_id);

CREATE TABLE IF NOT EXISTS cms_pages (
  id uuid PRIMARY KEY,
  slug varchar(120) NOT NULL,
  locale varchar(5) NOT NULL DEFAULT 'en',
  title varchar(200) NOT NULL,
  body text NOT NULL DEFAULT '',
  status varchar(20) NOT NULL DEFAULT 'draft',
  updated_by_admin_id uuid REFERENCES platform_admins(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS cms_pages_slug_locale_uidx ON cms_pages (slug, locale);

CREATE TABLE IF NOT EXISTS platform_settings (
  key varchar(80) PRIMARY KEY,
  value_json text NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by_admin_id uuid REFERENCES platform_admins(id) ON DELETE SET NULL
);
