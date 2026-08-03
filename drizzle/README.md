# Drizzle SQL migrations (canonical)

CarCare Digital applies schema changes from the hand-written SQL files in this folder.

## Production / VPS (canonical)

```bash
cd /opt/carcare
./scripts/migrate-with-psql.sh
```

The script:

1. Ensures a `schema_migrations` table on Postgres
2. Applies every `drizzle/*.sql` file in sorted order
3. Skips files already recorded in `schema_migrations`

Requires compose Postgres up and `.env.production` present.

## Local alternatives

```bash
# push schema from Drizzle TS definitions (dev only — not the VPS path)
npm run db:push

# drizzle-kit migrate expects a meta journal; we do not maintain one.
# Prefer migrate-with-psql.sh so prod and local stay aligned.
./scripts/migrate-with-psql.sh
```

## Adding a migration

1. Add `drizzle/00NN_description.sql` (idempotent `IF NOT EXISTS` where possible)
2. Update matching tables in `src/lib/db/schema/*`
3. Run `./scripts/migrate-with-psql.sh` on each environment

Do **not** rely on `drizzle-kit generate` as the source of truth until a journal is formally introduced.
