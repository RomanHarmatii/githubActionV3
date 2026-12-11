import { test as setup } from "@playwright/test";

setup("Global setup", async ({ page }) => {
  console.log("setup");
  await page.goto("https://qauto.forstudy.space/panel/garage");

  await page.context().setStorageState({
    storageState: {
      cookies: [
        {
          name: "sid",
          value:
            "s:EMTrTotpmY0O07gXHilnxTNqQhOCpOaz.IINhiD543Jf5nR+MbFRnXOjgwmyRJnmN70i22vuQ6L4",
          domain: ".forstudy.space",
          path: "/",
        },
      ],
    },
  });
});
