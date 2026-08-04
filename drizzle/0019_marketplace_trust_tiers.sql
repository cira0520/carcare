-- Trust ladder: basic → verified → certified (varchar to match app schema).
ALTER TABLE "marketplace_listings"
  ADD COLUMN IF NOT EXISTS "trust_tier" varchar(32) DEFAULT 'basic' NOT NULL;

ALTER TABLE "marketplace_listings"
  ADD COLUMN IF NOT EXISTS "certified_badge" boolean DEFAULT false NOT NULL;

CREATE INDEX IF NOT EXISTS "marketplace_listings_trust_tier_idx"
  ON "marketplace_listings" ("trust_tier");

CREATE INDEX IF NOT EXISTS "marketplace_listings_certified_idx"
  ON "marketplace_listings" ("certified_badge");

-- Promote existing verified listings into the verified tier.
UPDATE "marketplace_listings"
SET "trust_tier" = 'verified'
WHERE "verified_badge" = true
  AND ("trust_tier" IS NULL OR "trust_tier" = 'basic');
