import { test, expect } from "@playwright/test";
import {
  createVehicle,
  path,
  registerUser,
  SAMPLE_PHOTO,
  submitForm,
} from "./helpers";

test.describe("Garage smoke (vehicle → service → passport → reminder)", () => {
  test("vehicle + photo + service + public passport", async ({ page }) => {
    await registerUser(page);

    await page.goto(path("/app/vehicles/new"));
    await page.locator("#make").selectOption({ label: "Abarth" });
    await page.locator("#model").selectOption({ label: "124 Spider" });
    await page.locator("#engine").fill("1.4 Turbo QA");
    await page.locator("#year").selectOption({
      label: String(new Date().getFullYear() - 5),
    });
    await page.locator("#currentKm").fill("45000");
    await page.locator("#photo").setInputFiles(SAMPLE_PHOTO);
    await submitForm(page);
    await expect(page).toHaveURL(/\/app\/vehicles\/[0-9a-f-]+$/i, {
      timeout: 45_000,
    });
    const vehicleUrl = page.url();
    await expect(page.locator("main")).toContainText(/Abarth|124/i);
    // Photo may be local upload or S3 depending on env — detail page should still load.

    // Service book entry
    await page.goto(`${vehicleUrl}/services/new`);
    await page.locator("#servedAt").fill("2024-06-15");
    await page.locator("#odometerKm").fill("44000");
    await submitForm(page);
    await expect(page).toHaveURL(/\/(services|vehicles)\//, { timeout: 30_000 });
    await expect(page.locator("main")).toContainText(/service|servis|oil|Abarth|124/i);

    // Passport enable → public link
    await page.goto(`${vehicleUrl}/passport`);
    const publish = page.getByRole("button", {
      name: /publish passport|objavi|enable|aktiviraj/i,
    });
    await expect(publish).toBeVisible();
    await publish.click();
    const publicLink = page.locator('a[href*="/p/"]');
    await expect(publicLink.first()).toBeVisible({ timeout: 20_000 });
    const href = (await publicLink.first().getAttribute("href")) || "";
    expect(href).toMatch(/\/p\//);

    // Public passport without session
    await page.context().clearCookies();
    const match = href.match(/(\/[a-z]{2})?\/p\/[A-Za-z0-9_-]+/);
    expect(match).toBeTruthy();
    const publicPath = match![0].startsWith("/p/")
      ? path(match![0])
      : match![0];
    await page.goto(publicPath.startsWith("http") ? publicPath : publicPath);
    await expect(page.locator("body")).toContainText(/Abarth|124|passport|pasoš|pasos|km/i);
  });

  test("reminder + billing + assistant pages", async ({ page }) => {
    await registerUser(page);
    await createVehicle(page);

    await page.goto(path("/app/reminders/new"));
    await page.locator("#title").fill("QA registration renewal");
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    await page.locator("#dueDate").fill(d.toISOString().slice(0, 10));
    await submitForm(page);
    await expect(page).toHaveURL(/\/reminders/, { timeout: 30_000 });
    await expect(page.locator("main")).toContainText(
      /QA registration|Oil change|Registration|reminder|podsetnik/i,
    );

    await page.goto(path("/app/billing"));
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator("main")).toContainText(/plan|billing|premium|free|pretplata/i);

    await page.goto(path("/app/assistant"));
    await expect(page.locator("main")).toBeVisible();
    expect(page.url()).toMatch(/\/assistant/);
  });
});
