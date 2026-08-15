# Premium UI redesign notes

## Dark mode

CarCare Digital remains **dark-first** (forced `html.dark`). Layered surfaces were added (`--surface-elevated`, `--surface-overlay`) instead of flat pure black. Full light/system theme switching is prepared via tokens but not enabled, matching the existing product architecture.

## Mobile

Consumer `/app` uses a fixed bottom nav (`AppMobileNav`) with Home / Garage / AI / Costs / More. Desktop keeps the horizontal chrome strip.

## Scores on main

Without Vehicle Truth Engine merged, **Health** is derived from service-interval status and **Integrity** from existing history trust (`computeHistoryTrust`). Labels keep the concepts separate.
