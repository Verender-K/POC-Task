import { test, expect } from "@playwright/test";
import { ProductAPI } from "../../api/ProductAPI.js";

test.describe("Products API validation", () => {
  // Test 1: Verify response status
  test("Verify GET products returns status 200", async ({
    request,
  }) => {
    const productAPI = new ProductAPI(request);

    const response = await productAPI.getProducts();

    await productAPI.verifyResponse(response);

    console.log("Response status:", response.status());
  });

  // Test 2: Verify response structure
  test("Verify products response structure", async ({
    request,
  }) => {
    const productAPI = new ProductAPI(request);

    const response = await productAPI.getProducts();

    await productAPI.verifyResponse(response);

    const body = await response.json();

    productAPI.verifyResponseStructure(body);

    console.log("Response structure verified");
    console.log("Total products:", body.total);
  });

  // Test 3: Verify individual product structure
  test("Verify individual product structure", async ({
    request,
  }) => {
    const productAPI = new ProductAPI(request);

    const response = await productAPI.getProducts();

    await productAPI.verifyResponse(response);

    const body = await response.json();

    productAPI.verifyResponseStructure(body);

    productAPI.verifyProductStructure(body.data);

    console.log("Products verified:", body.data.length);
  });

  // Test 4: Verify pagination metadata
  test("Verify product pagination metadata", async ({
    request,
  }) => {
    const productAPI = new ProductAPI(request);

    const response = await productAPI.getProducts(1);

    await productAPI.verifyResponse(response);

    const body = await response.json();

    productAPI.verifyResponseStructure(body);

    productAPI.verifyPagination(body, 1);

    console.log("Current page:", body.current_page);
    console.log("Products per page:", body.per_page);
    console.log("Total pages:", body.last_page);
    console.log("Total products:", body.total);
  });

  // Test 5: Verify different products across pages
  test("Verify pagination returns different products", async ({
    request,
  }) => {
    const productAPI = new ProductAPI(request);

    // Retrieve first page
    const firstResponse = await productAPI.getProducts(1);

    await productAPI.verifyResponse(firstResponse);

    const firstPage = await firstResponse.json();

    productAPI.verifyResponseStructure(firstPage);
    productAPI.verifyPagination(firstPage, 1);

    expect(firstPage.last_page).toBeGreaterThanOrEqual(2);

    // Retrieve second page
    const secondResponse = await productAPI.getProducts(2);

    await productAPI.verifyResponse(secondResponse);

    const secondPage = await secondResponse.json();

    productAPI.verifyResponseStructure(secondPage);
    productAPI.verifyPagination(secondPage, 2);

    // Verify total product count remains consistent
    expect(secondPage.total).toBe(firstPage.total);

    // Retrieve product IDs
    const firstPageIds = firstPage.data.map(
      (product) => product.id
    );

    const secondPageIds = secondPage.data.map(
      (product) => product.id
    );

    // Verify no duplicate products within each page
    expect(new Set(firstPageIds).size).toBe(
      firstPageIds.length
    );

    expect(new Set(secondPageIds).size).toBe(
      secondPageIds.length
    );

    // Verify no duplicate products across pages
    const duplicateIds = firstPageIds.filter((id) =>
      secondPageIds.includes(id)
    );

    expect(duplicateIds).toHaveLength(0);

    console.log("Page 1 products:", firstPageIds.length);
    console.log("Page 2 products:", secondPageIds.length);
    console.log("Duplicate products:", duplicateIds.length);
    console.log("Pagination verification successful");
  });
});