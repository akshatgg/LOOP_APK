import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end journeys. Expects the API (:8110, with sample data) and the web app (:5130) to be running:
 *   cd loop-api && ./dev_start.sh --seed      and      cd loop-web && npm run dev
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:5130",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
