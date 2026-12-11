import { test, expect } from "@playwright/test";
test("Check h1", async ({ page }) => {
  await page.goto("https://playwright.dev/docs/evaluating");

  await page.evaluate(() => {
    const h1Tags = document.querySelectorAll("h7");

    if (h1Tags.length > 1 || h1Tags.length === 0) {
      throw new Error(`Invalid number of h1 tags - ${h1Tags.length}`);
    } else {
      console.log("true");
    }
  });
});

test("Add cookies", async ({ context }) => {
  await context.addCookies([
    {
      name: "testName",
      value: "testValue",
      domain: ".cypress.io",
      path: "/",
    },
  ]);
  const page = await context.newPage();
  await page.goto("https://playwright.dev/docs/evaluating");

  console.log(await context.cookies());
  // Dispose context once it's no longer needed.
  await context.close();
});

test("Storage tests", async ({ context }) => {
  await context.setStorageState({
    origins: [
      {
        origin: "https://playwright.dev",
        localStorage: [{ name: "theme-e2a", value: "dark" }],
      },
    ],
  });

  const page = await context.newPage();
  await page.goto("https://playwright.dev/docs/evaluating");

  const storage = (await context.storageState()).origins;

  //   console.log(storage[0].localStorage)

  expect(storage[0].localStorage[0].name).toBe("theme-e2a");
  expect(storage[0].localStorage[0].value).toBe("dark");
});
