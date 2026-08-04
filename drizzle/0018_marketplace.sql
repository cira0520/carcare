-- Verified vehicle marketplace module
CREATE TABLE IF NOT EXISTS seller_profiles (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  display_name varchar(120) NOT NULL,
  bio text,
  city varchar(80),
  country varchar(80),
  phone varchar(40),
  avatar_url text,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS seller_profiles_user_id_uidx ON seller_profiles(user_id);
CREATE INDEX IF NOT EXISTS seller_profiles_city_idx ON seller_profiles(city);

CREATE TABLE IF NOT EXISTS dealer_accounts (
  id uuid PRIMARY KEY,
  owner_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_name varchar(160) NOT NULL,
  legal_name varchar(160),
  tax_id varchar(64),
  city varchar(80),
  country varchar(80),
  phone varchar(40),
  website text,
  logo_url text,
  verified_badge boolean NOT NULL DEFAULT false,
  plan varchar(32) NOT NULL DEFAULT 'dealer',
  status varchar(32) NOT NULL DEFAULT 'active',
  stripe_customer_id varchar(120),
  stripe_subscription_id varchar(120),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS dealer_accounts_owner_idx ON dealer_accounts(owner_user_id);
CREATE INDEX IF NOT EXISTS dealer_accounts_status_idx ON dealer_accounts(status);

CREATE TABLE IF NOT EXISTS dealer_members (
  id uuid PRIMARY KEY,
  dealer_id uuid NOT NULL REFERENCES dealer_accounts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role varchar(32) NOT NULL DEFAULT 'staff',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS dealer_members_dealer_user_uidx ON dealer_members(dealer_id, user_id);
CREATE INDEX IF NOT EXISTS dealer_members_user_idx ON dealer_members(user_id);

CREATE TABLE IF NOT EXISTS vehicle_profiles (
  id uuid PRIMARY KEY,
  vehicle_id uuid NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  owners_count integer NOT NULL DEFAULT 1,
  accident_reported boolean NOT NULL DEFAULT false,
  accident_notes text,
  ownership_notes text,
  health_summary text,
  ai_health_analysis text,
  known_issues_summary text,
  future_maintenance_summary text,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS vehicle_profiles_vehicle_uidx ON vehicle_profiles(vehicle_id);

CREATE TABLE IF NOT EXISTS vehicle_scores (
  id uuid PRIMARY KEY,
  vehicle_id uuid NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  total_score integer NOT NULL DEFAULT 0,
  maintenance_score integer NOT NULL DEFAULT 0,
  history_score integer NOT NULL DEFAULT 0,
  mileage_score integer NOT NULL DEFAULT 0,
  dtc_score integer NOT NULL DEFAULT 0,
  ownership_score integer NOT NULL DEFAULT 0,
  reasons_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  computed_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS vehicle_scores_vehicle_uidx ON vehicle_scores(vehicle_id);
CREATE INDEX IF NOT EXISTS vehicle_scores_total_idx ON vehicle_scores(total_score);

CREATE TABLE IF NOT EXISTS verification_reports (
  id uuid PRIMARY KEY,
  vehicle_id uuid NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  score_id uuid REFERENCES vehicle_scores(id) ON DELETE SET NULL,
  status varchar(32) NOT NULL DEFAULT 'draft',
  summary text,
  service_history_summary text,
  report_json jsonb,
  generated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS verification_reports_vehicle_idx ON verification_reports(vehicle_id);
CREATE INDEX IF NOT EXISTS verification_reports_status_idx ON verification_reports(status);

CREATE TABLE IF NOT EXISTS marketplace_listings (
  id uuid PRIMARY KEY,
  vehicle_id uuid NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  seller_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seller_profile_id uuid REFERENCES seller_profiles(id) ON DELETE SET NULL,
  dealer_id uuid REFERENCES dealer_accounts(id) ON DELETE SET NULL,
  slug varchar(160) NOT NULL,
  title varchar(200) NOT NULL,
  description text,
  ai_description text,
  make varchar(80) NOT NULL,
  model varchar(80) NOT NULL,
  year integer NOT NULL,
  engine varchar(120),
  transmission varchar(32) NOT NULL,
  fuel varchar(32) NOT NULL,
  mileage_km integer NOT NULL,
  location_city varchar(80),
  location_country varchar(80),
  price_amount numeric(12, 2) NOT NULL,
  currency varchar(8) NOT NULL DEFAULT 'EUR',
  status varchar(32) NOT NULL DEFAULT 'draft',
  trust_tier varchar(32) NOT NULL DEFAULT 'basic',
  verified_badge boolean NOT NULL DEFAULT false,
  certified_badge boolean NOT NULL DEFAULT false,
  vehicle_score integer,
  maintenance_score integer,
  published_at timestamptz,
  expires_at timestamptz,
  view_count integer NOT NULL DEFAULT 0,
  favorite_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS marketplace_listings_slug_uidx ON marketplace_listings(slug);
CREATE UNIQUE INDEX IF NOT EXISTS marketplace_listings_vehicle_active_uidx
  ON marketplace_listings(vehicle_id)
  WHERE status IN ('draft', 'published', 'reserved');
CREATE INDEX IF NOT EXISTS marketplace_listings_status_idx ON marketplace_listings(status);
CREATE INDEX IF NOT EXISTS marketplace_listings_trust_tier_idx ON marketplace_listings(trust_tier);
CREATE INDEX IF NOT EXISTS marketplace_listings_seller_idx ON marketplace_listings(seller_user_id);
CREATE INDEX IF NOT EXISTS marketplace_listings_dealer_idx ON marketplace_listings(dealer_id);
CREATE INDEX IF NOT EXISTS marketplace_listings_make_model_idx ON marketplace_listings(make, model);
CREATE INDEX IF NOT EXISTS marketplace_listings_price_idx ON marketplace_listings(price_amount);
CREATE INDEX IF NOT EXISTS marketplace_listings_year_idx ON marketplace_listings(year);
CREATE INDEX IF NOT EXISTS marketplace_listings_mileage_idx ON marketplace_listings(mileage_km);
CREATE INDEX IF NOT EXISTS marketplace_listings_score_idx ON marketplace_listings(vehicle_score);
CREATE INDEX IF NOT EXISTS marketplace_listings_verified_idx ON marketplace_listings(verified_badge);
CREATE INDEX IF NOT EXISTS marketplace_listings_certified_idx ON marketplace_listings(certified_badge);

CREATE TABLE IF NOT EXISTS listing_photos (
  id uuid PRIMARY KEY,
  listing_id uuid NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
  url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_cover boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS listing_photos_listing_idx ON listing_photos(listing_id, sort_order);

CREATE TABLE IF NOT EXISTS listing_favorites (
  id uuid PRIMARY KEY,
  listing_id uuid NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS listing_favorites_user_listing_uidx ON listing_favorites(user_id, listing_id);
CREATE INDEX IF NOT EXISTS listing_favorites_listing_idx ON listing_favorites(listing_id);

CREATE TABLE IF NOT EXISTS marketplace_messages (
  id uuid PRIMARY KEY,
  listing_id uuid NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
  from_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS marketplace_messages_listing_idx ON marketplace_messages(listing_id);
CREATE INDEX IF NOT EXISTS marketplace_messages_to_user_idx ON marketplace_messages(to_user_id);

CREATE TABLE IF NOT EXISTS marketplace_subscriptions (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dealer_id uuid REFERENCES dealer_accounts(id) ON DELETE SET NULL,
  plan varchar(32) NOT NULL,
  status varchar(32) NOT NULL DEFAULT 'active',
  current_period_end timestamptz,
  stripe_subscription_id varchar(120),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS marketplace_subscriptions_user_idx ON marketplace_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS marketplace_subscriptions_plan_idx ON marketplace_subscriptions(plan, status);

CREATE TABLE IF NOT EXISTS marketplace_payments (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription_id uuid REFERENCES marketplace_subscriptions(id) ON DELETE SET NULL,
  amount numeric(12, 2) NOT NULL,
  currency varchar(8) NOT NULL DEFAULT 'EUR',
  provider varchar(32) NOT NULL DEFAULT 'stripe',
  provider_payment_id varchar(160),
  status varchar(32) NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS marketplace_payments_user_idx ON marketplace_payments(user_id);
CREATE INDEX IF NOT EXISTS marketplace_payments_status_idx ON marketplace_payments(status);
