import { test, expect } from "@playwright/test"

const routes = [
  { path: "/" },
  { path: "#/projects" },
  { path: "#/resume" },
  { path: "#/writing" },
]

test.describe("Route loading and asset integrity", () => {
  for (const route of routes) {
    test(`loads ${route.path} without errors`, async ({ page }) => {
      const failedRequests: string[] = []
      const consoleErrors: string[] = []

      page.on("requestfailed", (request) => {
        failedRequests.push(request.url())
      })
      page.on("response", (response) => {
        if (response.status() >= 400) {
          failedRequests.push(`${response.url()} (${response.status()})`)
        }
      })
      page.on("console", (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text())
        }
      })

      await page.goto(route.path, { waitUntil: "networkidle" })
      await page.waitForTimeout(3000)

      const rootContent = await page.locator("#root").innerHTML()
      console.log(`Route ${route.path}: rootContent length = ${rootContent.length}`)
      console.log(`Route ${route.path}: console errors = ${JSON.stringify(consoleErrors)}`)

      expect(rootContent.length).toBeGreaterThan(0)
      expect(failedRequests).toEqual([])
    })
  }
})
