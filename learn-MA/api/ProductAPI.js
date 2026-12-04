import { expect } from "@playwright/test";

export class ProductAPI {
  constructor(request) {
    this.request = request;
    this.baseURL = process.env.API_BASE_URL;
  }

  // Retrieve products for a specific page
  async getProducts(pageNumber = 1) {
    const response = await this.request.get(
      `${this.baseURL}/products`,
      {
        params: {
          page: pageNumber,
        },
      }
    );

    return response;
  }

  // Verify HTTP status and content type
  async verifyResponse(response) {
    expect(response.status()).toBe(200);

    expect(response.headers()["content-type"]).toContain(
      "application/json"
    );
  }

  // Verify response structure
  verifyResponseStructure(body) {
    expect(body).toEqual(
      expect.objectContaining({
        current_page: expect.any(Number),
        per_page: expect.any(Number),
        last_page: expect.any(Number),
        total: expect.any(Number),
        data: expect.any(Array),
      })
    );

    expect(body.data.length).toBeGreaterThan(0);
  }

  // Verify individual product structure
  verifyProductStructure(products) {
    for (const product of products) {
      expect(product).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          description: expect.any(String),
          price: expect.any(Number),
          in_stock: expect.any(Boolean),
          is_rental: expect.any(Boolean),
        })
      );

      expect(product.id.trim()).not.toBe("");
      expect(product.name.trim()).not.toBe("");
      expect(product.price).toBeGreaterThanOrEqual(0);
    }
  }

  // Verify pagination metadata
  verifyPagination(body, expectedPage) {
    expect(body.current_page).toBe(expectedPage);

    expect(body.per_page).toBeGreaterThan(0);

    expect(body.total).toBeGreaterThan(0);

    expect(body.data.length).toBeLessThanOrEqual(
      body.per_page
    );

    expect(body.last_page).toBe(
      Math.ceil(body.total / body.per_page)
    );

    expect(body.current_page).toBeLessThanOrEqual(
      body.last_page
    );

    const expectedCount = Math.min(
      body.per_page,
      body.total - (expectedPage - 1) * body.per_page
    );

    expect(body.data.length).toBe(expectedCount);
  }
}