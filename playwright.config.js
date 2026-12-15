import { defineConfig } from "@playwright/test";
import dotenv from "dotenv";
import { existsSync, readFileSync } from "fs";
import path from "path";
import assert from "assert";

const loadEnvironmentFile = (name) => {
  const filePath = path.resolve(`.env.${name}`);
  return existsSync(filePath) ? dotenv.parse(readFileSync(filePath)) : {};
};

const getProjectEnvironment = (name) => {
  const prefix = name.toUpperCase();
  const local = loadEnvironmentFile(name);
  const baseURL = process.env[`${prefix}_BASE_URL`] || local.BASE_URL;
  const username = process.env[`${prefix}_TEST_USERNAME`] || local.TEST_USERNAME;
  const password = process.env[`${prefix}_PASSWORD`] || local.PASSWORD;

  assert(baseURL, `${prefix}_BASE_URL is undefined`);
  assert(username, `${prefix}_TEST_USERNAME is undefined`);
  assert(password, `${prefix}_PASSWORD is undefined`);

  return { baseURL, username, password };
};

const prodEnvironment = getProjectEnvironment("prod");
const stagingEnvironment = getProjectEnvironment("staging");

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
        baseURL: prodEnvironment.baseURL,
        httpCredentials: {
          username: prodEnvironment.username,
          password: prodEnvironment.password,
        },
      },
      // dependencies: ["setup"],
    },
    {
      name: "staging",
      use: {
        baseURL: stagingEnvironment.baseURL,
        httpCredentials: {
          username: stagingEnvironment.username,
          password: stagingEnvironment.password,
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
