import { expect } from "@playwright/test";

export class CheckoutPage {
  constructor(page) {
    this.page = page;

    // Checkout navigation
    this.proceedFromCart = page.getByTestId("proceed-1");
    this.proceedFromLogin = page.getByTestId("proceed-2");
    this.proceedFromAddress = page.getByTestId("proceed-3");

    // Billing address locators
    this.streetInput = page.getByTestId("street");
    this.cityInput = page.getByTestId("city");
    this.stateInput = page.getByTestId("state");
    this.countryInput = page.getByTestId("country");
    this.postalCodeInput = page.getByTestId("postal_code");

    // House number locator
    this.houseNumberInput = page.getByRole("textbox", {
      name: "House number",
      exact: true,
    });
    // Payment locators
    this.paymentMethod = page.getByTestId("payment-method");
    this.confirmButton = page.getByTestId("finish");

    // Confirmation locators
    this.paymentSuccessMessage = page.getByText(
      "Payment was successful",
      { exact: true }
    );

this.orderConfirmation = page.getByText(
  /Thanks for your order! Your invoice number is/i
);
  }

  // Proceed from shopping cart
  async proceedToCheckout() {
    await this.proceedFromCart.click();

    await expect(this.proceedFromLogin).toBeVisible();

    await this.proceedFromLogin.click();

    await expect(this.streetInput).toBeVisible();
  }

  // Complete billing address
  async fillBillingAddress(address) {
  await this.countryInput.selectOption({
    value: address.country,
  });

  await this.postalCodeInput.fill(address.postal_code);
  await this.houseNumberInput.fill(address.house_number);

  await this.streetInput.fill(address.street);
  await this.cityInput.fill(address.city);
  await this.stateInput.fill(address.state);

  await expect(this.proceedFromAddress).toBeEnabled();
}

  // Proceed to payment
  async proceedToPayment() {
    await this.proceedFromAddress.click();

    await expect(this.paymentMethod).toBeVisible();
  }

  // Select payment method
  async selectPaymentMethod(method) {
    await this.paymentMethod.selectOption({
      value: method,
    });

    await expect(this.paymentMethod).toHaveValue(method);
  }

  // Confirm payment
  async confirmPayment() {
    await this.confirmButton.click();

    await expect(this.paymentSuccessMessage).toBeVisible({
      timeout: 15000,
    });
  }

  // Complete order and verify confirmation
  async completeOrder() {
    await this.confirmButton.click();

    await expect(this.orderConfirmation).toBeVisible({
      timeout: 15000,
    });
  }

  // Retrieve order confirmation details
  async getOrderConfirmation() {
    return (await this.orderConfirmation.innerText()).trim();
  }

  
  // Get billing address field
getBillingField(fieldName) {
  const fields = {
    postal_code: this.postalCodeInput,
    house_number: this.houseNumberInput,
    street: this.streetInput,
    city: this.cityInput,
    state: this.stateInput,
  };

  const field = fields[fieldName];

  if (!field) {
    throw new Error(`Unknown billing field: ${fieldName}`);
  }

  return field;
}

// Clear a billing address field
async clearBillingField(fieldName) {
  const field = this.getBillingField(fieldName);

  await field.clear();
  await field.press("Tab");

  await expect(field).toHaveValue("");
}

// Verify checkout is blocked for missing billing information
async verifyBillingValidation() {
  await expect(this.proceedFromAddress).toBeDisabled();

  await expect(
    this.page.getByRole("heading", {
      name: "Billing Address",
      exact: true,
    })
  ).toBeVisible();
}

// Verify payment is blocked without selecting a method
async verifyMissingPaymentMethod() {
  await expect(this.paymentMethod).toHaveValue("");

  await expect(this.confirmButton).toBeDisabled();
}

// Enter invalid credit card number
async enterInvalidCardNumber(cardNumber) {
  const cardNumberInput = this.page.getByRole("textbox", {
    name: /card number/i,
  });

  await cardNumberInput.fill(cardNumber);
  await cardNumberInput.press("Tab");
}

// Verify credit card validation
async verifyInvalidCardError() {
  await expect(
    this.page.getByText(
      /invalid card number|card number is invalid|card number must|card number should|invalid format/i
    )
  ).toBeVisible();

  await expect(this.confirmButton).toBeDisabled();
}
}