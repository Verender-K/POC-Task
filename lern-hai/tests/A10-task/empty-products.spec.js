import { test, expect } from "@playwright/test";
import { HomePage } from "../../pages/HomePage.js";

test.use({ serviceWorkers: "block" });

test("Mock products API and verify empty state", async ({ page }) => {
  const homePage = new HomePage(page);

  // Prepare empty product response
  const mockResponse = {
    current_page: 1,
    data: [],
    from: null,
    last_page: 1,
    per_page: 9,
    to: null,
    total: 0,
    next_page_url: null,
    prev_page_url: null,
  };

  let interceptedRequests = 0;

  // Intercept products API
  await page.route(
    (url) =>
      url.origin === new URL(process.env.API_BASE_URL).origin &&
      url.pathname === "/products",

    async (route) => {
      const method = route.request().method();

      // Support GET and QUERY requests
      if (method === "GET" || method === "QUERY") {
        console.log("Intercepted method:", method);
        console.log("Intercepted API:", route.request().url());

        await route.fulfill({
          status: 200,
          contentType: "application/json",
          json: mockResponse,
        });

        interceptedRequests++;
      } else {
        await route.continue();
      }
    }
  );

  // Open homepage
  await homePage.goto(false);

  // Verify API interception
  await expect
    .poll(() => interceptedRequests)
    .toBeGreaterThan(0);

  // Verify empty state
  await homePage.verifyEmptyState();

  console.log("Products API successfully intercepted");
  console.log("Mocked product count:", mockResponse.total);
  console.log("Empty state verification successful");
});