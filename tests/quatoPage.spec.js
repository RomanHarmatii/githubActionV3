import { test, expect } from "@playwright/test";

test.describe("Quato tests", () => {
  test("garage", async ({ page }) => {
    await page.locator(".btn.btn-primary").click();
  });
});
