import { test, expect } from "@playwright/test";
import { UserAPI } from "../../api/UserAPI.js";
import { generateUserData } from "../../utils/testData.js";
import { LoginPage } from "../../pages/LoginPage.js";
import { AccountPage } from "../../pages/AccountPage.js";
import { HomePage } from "../../pages/HomePage.js";
import { ProductPage } from "../../pages/ProductPage.js";
import { CartPage } from "../../pages/CartPage.js";
import { CheckoutPage } from "../../pages/CheckoutPage.js";

test.describe("Checkout validation tests", () => {
  let checkoutPage;

  // Prepare fresh customer and cart before every test
  test.beforeEach(async ({ request, page }) => {
    const userAPI = new UserAPI(request);
    const loginPage = new LoginPage(page);
    const accountPage = new AccountPage(page);
    const homePage = new HomePage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    checkoutPage = new CheckoutPage(page);

    // Register a fresh customer
    const userData = generateUserData();

    await userAPI.registerUser(userData);

    // Login through UI
    await loginPage.goto();

    await loginPage.login(
      userData.email,
      userData.password
    );

    await accountPage.verifyAccountPage();

    // Open homepage
    await homePage.goto();

    const availableProducts = await homePage.getProductNames();

    let selectedProduct;

    // Select an available product dynamically
    for (
      let index = 0;
      index < availableProducts.length;
      index++
    ) {
      await homePage.goto();

      await homePage.openProduct(index);

      if (!(await productPage.isAvailable())) {
        continue;
      }

      selectedProduct = await productPage.getProductDetails();

      await productPage.addToCart(1);

      break;
    }

    expect(selectedProduct).toBeDefined();

    // Open and verify cart
    await cartPage.goto();

    await cartPage.verifyProductCount(1);

    await cartPage.verifyCartTotal([selectedProduct]);

    // Open billing address
    await checkoutPage.proceedToCheckout();

    // Fill valid billing information
    await checkoutPage.fillBillingAddress(userData.address);
  });

  // Data-driven scenarios for missing billing fields
  const missingFields = [
    { field: "postal_code", name: "Postal code" },
    { field: "house_number", name: "House number" },
    { field: "street", name: "Street" },
    { field: "city", name: "City" },
    { field: "state", name: "State" },
  ];

  for (const data of missingFields) {
    test(`Verify checkout is blocked when ${data.name} is missing`, async () => {
      await checkoutPage.clearBillingField(data.field);

      await checkoutPage.verifyBillingValidation();

      console.log(
        `Checkout correctly blocked: ${data.name} is missing`
      );
    });
  }

  // Verify missing payment method
  test("Verify checkout is blocked without payment method", async () => {
    await checkoutPage.proceedToPayment();

    await checkoutPage.verifyMissingPaymentMethod();

    console.log("Missing payment method validation passed");
  });

  // Verify invalid credit card details
  test("Verify validation error for invalid credit card number", async () => {
    await checkoutPage.proceedToPayment();

    await checkoutPage.selectPaymentMethod("credit-card");

    await checkoutPage.enterInvalidCardNumber("1234");

    await checkoutPage.verifyInvalidCardError();

    console.log("Invalid credit card validation passed");
  });
});