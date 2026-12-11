import { expect, test } from "@playwright/test";
import { faker } from "@faker-js/faker";

test.describe("API testing", () => {
  let token;
  test.beforeEach(async ({ request }) => {
    const response = await request.post(
      "https://qauto.forstudy.space/api/auth/signup",
      {
        data: {
          name: "John",
          lastName: "Dou",
          email: faker.internet.email(),
          password: "Qwerty12345!",
          repeatPassword: "Qwerty12345!",
        },
      },
    );

    expect(response.status()).toBe(201);

    token = response.headers()["set-cookie"].split(";")[0];
    console.log(token);
  });

  test("auth test", async ({ request }) => {
    const response = await request.get(
      "https://qauto.forstudy.space/api/users/profile",
      {
        headers: {
          cookies: token,
        },
      },
    );

    const body = await response.json();

    expect(response.status()).toBe(200);

    expect(body.status).toBe("ok");
  });
  test("response inresception", async ({ page }) => {
    await page.context().setStorageState({
      cookies: [
        {
          name: "sid",
          value: token.split("=")[1],
          path: "/",
          domain: ".forstudy.space",
        },
      ],
    });

    // await page.route(
    //   "https://qauto.forstudy.space/api/users/profile",
    //   async (route) => {
    //     const response = await route.fetch();
    //     const json = {
    //       status: "ok",
    //       data: {
    //         userId: 426172,
    //         photoFilename: "default-user.png",
    //         name: "changed",
    //         lastName: "name",
    //       },
    //     };
    //     await route.fulfill({ response, json });
    //   },
    // );
    await page.goto("https://qauto.forstudy.space/panel/garage");

    // await page.locator("#userNavDropdown").click();
    // await page.locator(".dropdown-item").getByText("Profile").click();

    await expect(async () => {
      await page.locator("#userNavDropdown").click();
      await page.locator(".dropdown-item").getByText("Profile").click();
      expect(page.url()).toContain("tests");
    }).toPass({
      timeout: 20_000,
    });
  });
});
