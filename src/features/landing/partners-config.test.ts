import { describe, expect, it } from "vitest";
import {
  normalizePlacements,
  parsePartnersConfig,
  placementsFromFormData,
  selectPartnersForPlacement,
} from "./partners-config";

describe("normalizePlacements", () => {
  it("shows everywhere when placements are omitted (legacy rows)", () => {
    expect(normalizePlacements(undefined)).toEqual({
      strip: true,
      dashboard: true,
      vin: true,
      footer: true,
    });
    expect(normalizePlacements({})).toEqual({
      strip: true,
      dashboard: true,
      vin: true,
      footer: true,
    });
  });

  it("defaults a missing dashboard flag to on so existing partners appear on /app", () => {
    expect(
      normalizePlacements({ strip: true, vin: false, footer: true }),
    ).toEqual({
      strip: true,
      dashboard: true,
      vin: false,
      footer: true,
    });
  });

  it("honours explicit false for every placement", () => {
    expect(
      normalizePlacements({
        strip: false,
        dashboard: false,
        vin: false,
        footer: false,
      }),
    ).toEqual({
      strip: false,
      dashboard: false,
      vin: false,
      footer: false,
    });
  });
});

describe("placementsFromFormData", () => {
  it("reads checked placement boxes including dashboard", () => {
    const form = new FormData();
    form.set("placement_strip", "1");
    form.set("placement_dashboard", "1");
    expect(placementsFromFormData(form)).toEqual({
      strip: true,
      dashboard: true,
      vin: false,
      footer: false,
    });
  });
});

describe("selectPartnersForPlacement", () => {
  const items = parsePartnersConfig(
    JSON.stringify({
      items: [
        {
          id: "a",
          name: "AutoHistory",
          logoUrl: "/media/partners/a.png",
          enabled: true,
          sortOrder: 0,
          placements: { strip: true, dashboard: true, vin: true, footer: false },
        },
        {
          id: "b",
          name: "Off",
          logoUrl: "/media/partners/b.png",
          enabled: false,
          sortOrder: 1,
          placements: { strip: true, dashboard: true, vin: true, footer: true },
        },
        {
          id: "c",
          name: "FooterOnly",
          logoUrl: "/media/partners/c.png",
          enabled: true,
          sortOrder: 2,
          placements: {
            strip: false,
            dashboard: false,
            vin: false,
            footer: true,
          },
        },
      ],
    }),
  ).items;

  it("returns enabled partners for the garage dashboard", () => {
    expect(selectPartnersForPlacement(items, "dashboard").map((p) => p.id)).toEqual([
      "a",
    ]);
  });

  it("excludes disabled partners from the homepage strip", () => {
    expect(selectPartnersForPlacement(items, "strip").map((p) => p.id)).toEqual([
      "a",
    ]);
  });

  it("keeps footer-only partners off the dashboard", () => {
    expect(selectPartnersForPlacement(items, "footer").map((p) => p.id)).toEqual([
      "c",
    ]);
  });
});
