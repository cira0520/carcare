# VIN Decoder

Provider-agnostic VIN decode for CarCare Digital vehicle onboarding.

## Architecture

```
src/features/vin/
  types.ts              # DecodedVehicleData + VinDecodeProvider interface
  validate.ts           # sanitize + ISO-3779 length/charset checks
  map-fields.ts         # NHTSA labels → app enums (fuel, body, transmission)
  service.ts            # decodeVin() entrypoint
  logging.ts            # audit log + admin stats
  providers/
    nhtsa.ts            # free NHTSA vPIC DecodeVinValues
    stubs.ts            # autodna / carvertical / vincario placeholders
    index.ts            # provider registry (VIN_PROVIDER env)
```

API: `POST /api/v1/vehicles/vin/decode` `{ "vin": "..." }` (session or Bearer auth).

Admin: `/admin/vin-lookups` — volume, success rate, recent queries.

## Env

| Variable | Default | Notes |
|----------|---------|--------|
| `VIN_PROVIDER` | `nhtsa` | Swap provider without UI changes |

## Migration

```bash
./scripts/migrate-with-psql.sh
# or
node scripts/migrate-postgres.mjs
```

Applies `drizzle/0023_vin_decoder.sql` (vehicle columns + `vin_decode_logs`).

## Rate limits

- 30 decode requests / 15 min per user
- 60 / 15 min per IP
- 8s NHTSA timeout
