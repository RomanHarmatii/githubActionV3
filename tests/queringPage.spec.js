import { test, expect } from "@playwright/test";
import { QueryingPage } from "../helpers/POM/queryingPage";

test.describe("Quering page", () => {
  let queryingPage;
  test.beforeEach(async ({ page }) => {
    queryingPage = new QueryingPage(page);
    await queryingPage.visit();
  });

  test("Email submit test", async ({ page }) => {
    const email = "email@gmail.com";

    await queryingPage.emailField.type(email);

    await queryingPage.passwordField.type("Password");
    await queryingPage.submitButton.click();

    await queryingPage.emailField.toHaveValue(email);
  });

  // test("Header test", async ({ page }) => {
  //   await queryingPage.header.utilitiesButton.click();
  //   await queryingPage.header.cypressApiButton.click();
  // });
});
