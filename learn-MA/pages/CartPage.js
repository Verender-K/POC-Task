import { expect } from "@playwright/test";

export class CartPage {
  constructor(page) {
    this.page = page;

    // Locators
    this.cartLink = page.getByTestId("nav-cart");
    this.cartTotal = page.getByTestId("cart-total");
    this.cartProducts = page.getByTestId("product-title");
  }

  // Open shopping cart
  async goto() {
    await this.cartLink.click();
    await expect(this.page).toHaveURL(/\/checkout/);
  }

  // Locate a specific product row
  getProductRow(productName) {
    return this.page.getByRole("row").filter({
      has: this.page.getByTestId("product-title").getByText(
        productName,
        { exact: true }
      ),
    });
  }

  // Verify number of different products
  async verifyProductCount(count) {
    await expect(this.cartProducts).toHaveCount(count);
  }

  // Change product quantity
  async updateQuantity(productName, quantity) {
    const row = this.getProductRow(productName);

    const quantityInput = row.getByTestId("product-quantity");

    await quantityInput.fill(String(quantity));

    // Trigger quantity update
    await quantityInput.press("Tab");

    await expect(quantityInput).toHaveValue(String(quantity));
  }

  // Convert currency into cents
  toCents(value) {
    const amount = Number(value.replace(/[^0-9.]/g, ""));

    return Math.round(amount * 100);
  }

  // Verify product name, price, quantity and line total
  async verifyProduct(product) {
    const row = this.getProductRow(product.name);

    await expect(row).toBeVisible();

    await expect(
      row.getByTestId("product-quantity")
    ).toHaveValue(String(product.quantity));

    const expectedPrice = Math.round(product.price * 100);

    const expectedLineTotal =
      expectedPrice * product.quantity;

    await expect
      .poll(async () => {
        const price = await row.getByTestId("product-price").innerText();

        return this.toCents(price);
      })
      .toBe(expectedPrice);

    await expect
      .poll(async () => {
        const total = await row.getByTestId("line-price").innerText();

        return this.toCents(total);
      })
      .toBe(expectedLineTotal);
  }

  // Verify overall cart total
  async verifyCartTotal(products) {
    const expectedTotal = products.reduce(
      (total, product) =>
        total + Math.round(product.price * 100) * product.quantity,
      0
    );

    await expect
      .poll(async () => {
        const total = await this.cartTotal.innerText();

        return this.toCents(total);
      })
      .toBe(expectedTotal);

    console.log("Expected cart total:", expectedTotal / 100);
  }
}