import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const LOCALE = process.env.PLAYWRIGHT_LOCALE || "en";

export function path(p: string) {
  const clean = p.startsWith("/") ? p : `/${p}`;
  return `/${LOCALE}${clean}`;
}

export function uniqueEmail(prefix = "qa") {
  return `${prefix}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@example.com`;
}

export async function submitForm(page: Page) {
  // Prefer the main content form — header also has a logout <form>.
  const mainSubmit = page.locator("main form button[type='submit']");
  if (await mainSubmit.count()) {
    await mainSubmit.first().click();
    return;
  }
  await page.locator("form button[type='submit']").last().click();
}

export async function registerUser(
  page: Page,
  opts?: { email?: string; password?: string; name?: string },
) {
  const email = opts?.email ?? uniqueEmail();
  const password = opts?.password ?? "TestPass123!";
  const name = opts?.name ?? "QA Tester";

  await page.goto(path("/register"));
  await page.locator("#name").fill(name);
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await submitForm(page);
  await expect(page).toHaveURL(new RegExp(`/${LOCALE}/app`), { timeout: 30_000 });
  return { email, password, name };
}

export async function loginUser(page: Page, email: string, password: string) {
  await page.goto(path("/login"));
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await submitForm(page);
}

export async function logoutUser(page: Page) {
  await page.getByRole("button", { name: /log out|odjava/i }).click();
  // logoutAction redirects to "/"
  await expect(page).toHaveURL(/\/(en|sr)?\/?$/, { timeout: 15_000 });
}

export async function createVehicle(page: Page) {
  await page.goto(path("/app/vehicles/new"));
  await page.locator("#make").selectOption({ label: "Abarth" });
  await page.locator("#model").selectOption({ label: "124 Spider" });
  // Catalog often has empty engines — free-text is required for submit.
  await page.locator("#engine").fill("1.4 Turbo QA");
  await page.locator("#year").selectOption({ label: String(new Date().getFullYear() - 5) });
  await page.locator("#currentKm").fill("45000");
  await page.locator("#fuel").selectOption({ value: "petrol" });
  await page.locator("#transmission").selectOption({ value: "manual" });
  await submitForm(page);
  await expect(page).toHaveURL(/\/app\/vehicles\/[0-9a-f-]+$/i, {
    timeout: 30_000,
  });
  return page.url();
}

/** Path to a tiny JPEG used for photo-upload smoke. */
export const SAMPLE_PHOTO = "e2e/fixtures/sample.jpg";

export async function apiLogin(
  request: APIRequestContext,
  email: string,
  password: string,
) {
  const res = await request.post("/api/v1/auth/login", {
    data: { email, password },
  });
  expect(res.ok()).toBeTruthy();
  const json = (await res.json()) as { data?: { token?: string } };
  expect(json.data?.token).toBeTruthy();
  return json.data!.token!;
}
