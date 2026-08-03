-- Fix crypto “I paid” contact email stored in admin settings.
-- Replaces any personal address (e.g. Gmail) with office@carcaredigital.com.

-- Preview:
-- SELECT key, value_json FROM platform_settings WHERE key = 'billing.crypto';

UPDATE platform_settings
SET
  value_json = jsonb_set(
    COALESCE(NULLIF(trim(value_json), '')::jsonb, '{}'::jsonb),
    '{contactEmail}',
    '"office@carcaredigital.com"'::jsonb,
    true
  )::text,
  updated_at = NOW()
WHERE key = 'billing.crypto';

-- Verify:
-- SELECT value_json FROM platform_settings WHERE key = 'billing.crypto';
