import { test, expect } from "../myFixtures.js";
import ActionsPage  from "../helpers/POM/actionsPage.js";
test.describe("Actions page tests", () => {
  let actionsPagePOM;
  test.beforeEach(async ({ page }) => {
    actionsPagePOM = new ActionsPage(page);
    actionsPagePOM.visit();
  });

  test("Coupon code test", { tag: "@smoke" }, async ({ page }) => {
    await actionsPagePOM.submitButton.click();
    await actionsPagePOM.toHaveText(
      actionsPagePOM.couponCodeConfirmationText,
      "Your form has been submitted!",
    );
  });
  test("Password field test", { tag: "@smoke" }, async ({ page }) => {
    await actionsPagePOM.password.click();
    await expect(actionsPagePOM.password).toHaveCSS(
      "border",
      "5px solid rgb(255, 165, 0)",
    );
  });
});
