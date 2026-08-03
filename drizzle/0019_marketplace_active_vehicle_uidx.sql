-- Allow a new listing after sold/archived: unique only for "active" rows.
DROP INDEX IF EXISTS marketplace_listings_vehicle_active_uidx;

CREATE UNIQUE INDEX IF NOT EXISTS marketplace_listings_vehicle_active_uidx
  ON marketplace_listings (vehicle_id)
  WHERE status IN ('draft', 'published', 'reserved');
