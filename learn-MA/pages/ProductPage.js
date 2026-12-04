import { expect } from "@playwright/test";

export class ProductPage {
  constructor(page) {
    this.page = page;

    // Locators
    this.productName = page.getByTestId("product-name");
    this.productPrice = page.getByTestId("unit-price");
    this.addToCartButton = page.getByTestId("add-to-cart");
    this.cartCount = page.getByTestId("cart-quantity");

    // Product added success notification
    this.cartSuccessMessage = page.getByRole("alert").filter({
      hasText: "Product added to shopping cart.",
    });
  }

  // Get product details
  async getProductDetails() {
    await expect(this.productName).toBeVisible();
    await expect(this.productPrice).toBeVisible();

    const name = (await this.productName.innerText()).trim();

    const priceText = await this.productPrice.innerText();

    const price = Number(priceText.replace(/[^0-9.]/g, ""));

    expect(price).toBeGreaterThan(0);

    return {
      name,
      price,
      quantity: 1,
    };
  }

  // Check product availability
  async isAvailable() {
    await expect(this.addToCartButton).toBeVisible();

    return await this.addToCartButton.isEnabled();
  }

  // Add product to cart
  async addToCart(expectedCartCount) {
    await expect(this.addToCartButton).toBeEnabled();

    await this.addToCartButton.click();

    // Verify successful product addition
    await expect(this.cartSuccessMessage).toBeVisible({
      timeout: 10000,
    });

    // Verify updated cart quantity
    await expect(this.cartCount).toHaveText(
      String(expectedCartCount),
      { timeout: 10000 }
    );
  }
}