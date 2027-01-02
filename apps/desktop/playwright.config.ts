import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || "http://localhost:5173",
    trace: "on-first-retry",
  },
  webServer:
    process.env.CI
      ? undefined
      : {
          command: "pnpm exec vite preview --port 5173 --strictPort",
          port: 5173,
          reuseExistingServer: !process.env.CI,
          timeout: 120000,
        },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
})
