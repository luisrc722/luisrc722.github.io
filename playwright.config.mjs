import { defineConfig } from "@playwright/test";

const localUrl = "http://127.0.0.1:8767";
const targetUrl = process.env.PORTFOLIO_TEST_URL;

export default defineConfig({
  testDir: "tests/browser",
  outputDir: process.env.PORTFOLIO_TEST_OUTPUT || "test-results",
  forbidOnly: Boolean(process.env.CI),
  workers: 1,
  use: { baseURL: targetUrl || localUrl, browserName: "chromium" },
  webServer: targetUrl ? undefined : {
    command: "python3 -m http.server 8767 --bind 127.0.0.1 --directory docs",
    url: localUrl,
    reuseExistingServer: false,
    stdout: "ignore",
    stderr: "ignore",
  },
});
