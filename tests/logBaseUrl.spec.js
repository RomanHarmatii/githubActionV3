import { test } from "@playwright/test";

test("Log configured base URL", async ({ browserName }, testInfo) => {
  const baseURL = new URL(testInfo.project.use.baseURL);
  baseURL.username = "";
  baseURL.password = "";
  baseURL.search = "";
  baseURL.hash = "";

  console.log(
    `[${testInfo.project.name}/${browserName}] Base URL: ${baseURL.toString()}`,
  );
});
