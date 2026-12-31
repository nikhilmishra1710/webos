import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:4173";

export default defineConfig({
    testDir: "./tests",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: "html",
    use: { baseURL, trace: "on-first-retry" },
    webServer: {
        command: "pnpm exec vite preview --port 4173 --strictPort",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
    },
    projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
