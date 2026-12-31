import { test, expect } from "@playwright/test"

const routes = [
  { path: "/", waitFor: "#root" },
  { path: "#/projects", waitFor: "#root" },
  { path: "#/resume", waitFor: "#root" },
  { path: "#/writing", waitFor: "#root" },
]

test.describe("Route loading and asset integrity", () => {
  for (const route of routes) {
    test(`loads ${route.path} without errors`, async ({ page }) => {
      const failedRequests: string[] = []

      page.on("requestfailed", (request) => {
        failedRequests.push(request.url())
      })
      page.on("response", (response) => {
        if (response.status() >= 400) {
          failedRequests.push(`${response.url()} (${response.status()})`)
        }
      })

      await page.goto(route.path, { waitUntil: "networkidle" })

      // Wait for React app to mount
      await page.waitForSelector("#root", { timeout: 15000 })

      // Wait a moment for any dynamic content
      await page.waitForTimeout(1000)

      // Verify the root div has content (React mounted)
      const rootContent = await page.locator("#root").innerHTML()
      expect(rootContent.length).toBeGreaterThan(0)

      // No failed requests (catches broken asset paths)
      expect(failedRequests).toEqual([])
    })
  }
})
