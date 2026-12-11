// @ts-check
import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";
import path from "path";
import assert from "assert";

const env = process.env.ENV || "prod";

dotenv.config({ path: path.resolve(`.env.${env}`) });

assert(process.env.TEST_USERNAME, "username is undefined");
assert(process.env.PASSWORD, "password is undefined");

console.log(process.env.TEST_USERNAME);
console.log(process.env.PASSWORD);

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: "./tests",
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : 8,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ["line"],
    ["json", { outputFile: "test-results/results.json" }],
    ["allure-playwright"],
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    // baseURL: "https://example.cypress.io",

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    actionTimeout: 5000,
  },

  projects: [
    // {
    //   name: "setup",
    //   testMatch: /.*\.setup\.js/,
    // },
    {
      name: "prod",
      use: {
        baseURL: process.env.BASE_URL,
        httpCredentials: {
          username: process.env.TEST_USERNAME,
          password: process.env.PASSWORD,
        },
      },
      // dependencies: ["setup"],
    },
    {
      name: "staging",
      use: {
        baseURL: process.env.BASE_URL,
        httpCredentials: {
          username: process.env.TEST_USERNAME,
          password: process.env.PASSWORD,
        },
      },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
