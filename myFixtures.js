import { test as base } from "@playwright/test";

export const test = base.extend({
  page: async ({ browser }, use) => {
    const context = await browser.newContext({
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

    const page = await context.newPage()

    await use(page);
  },
});

export { expect } from "@playwright/test";
