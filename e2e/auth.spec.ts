import { test, expect } from "@playwright/test";
import {
  loginUser,
  logoutUser,
  path,
  registerUser,
  submitForm,
  uniqueEmail,
} from "./helpers";

test.describe("Auth smoke", () => {
  test("health endpoints respond", async ({ request }) => {
    const live = await request.get("/api/health");
    expect(live.ok()).toBeTruthy();
    expect((await live.json()).status).toBe("ok");

    const ready = await request.get("/api/health?ready=1");
    expect([200, 503]).toContain(ready.status());
  });

  test("failed login shows alert and stays on login", async ({ page }) => {
    await loginUser(page, "nobody@example.com", "wrong-password-99");
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("logged-out /app redirects to login", async ({ page }) => {
    await page.goto(path("/app/vehicles"));
    await expect(page).toHaveURL(/\/login/);
  });

  test("register → app → logout → login success", async ({ page }) => {
    const { email, password } = await registerUser(page);
    await expect(page).toHaveURL(/\/app/);

    await logoutUser(page);
    await page.goto(path("/app"));
    await expect(page).toHaveURL(/\/login/);

    await loginUser(page, email, password);
    await expect(page).toHaveURL(/\/app/, { timeout: 30_000 });
  });

  test("duplicate register is rejected", async ({ page }) => {
    const email = uniqueEmail("dup");
    const password = "TestPass123!";
    await registerUser(page, { email, password });
    await page.context().clearCookies();
    await page.goto(path("/register"));
    await page.locator("#name").fill("Dup");
    await page.locator("#email").fill(email);
    await page.locator("#password").fill(password);
    await submitForm(page);
    await expect(page.getByRole("alert")).toBeVisible({ timeout: 15_000 });
  });
});
