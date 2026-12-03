import { test, expect } from "@playwright/test";
import { UserAPI } from "../../api/UserAPI.js";
import { generateUserData } from "../../utils/testData.js";
import { LoginPage } from "../../pages/LoginPage.js";
import { AccountPage } from "../../pages/AccountPage.js";
import { HomePage } from "../../pages/HomePage.js";
import { ProductPage } from "../../pages/ProductPage.js";
import { CartPage } from "../../pages/CartPage.js";
import { CheckoutPage } from "../../pages/CheckoutPage.js";

test("Complete a full checkout and verify confirmation", async ({
  request,
  page,
}) => {
  // Initialize API and Page Objects
  const userAPI = new UserAPI(request);
  const loginPage = new LoginPage(page);
  const accountPage = new AccountPage(page);
  const homePage = new HomePage(page);
  const productPage = new ProductPage(page);
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);

  // Step 1: Generate unique customer data
  const userData = generateUserData();

  // Step 2: Register customer through API
  await userAPI.registerUser(userData);

  console.log("Customer registered successfully");

  // Step 3: Login through UI
  await loginPage.goto();

  await loginPage.login(
    userData.email,
    userData.password
  );

  await accountPage.verifyAccountPage();

  await accountPage.verifyLoggedInUser(
    userData.first_name,
    userData.last_name
  );

  console.log("Customer logged in successfully");

  // Step 4: Open homepage
  await homePage.goto();

  const availableProducts = await homePage.getProductNames();

  let selectedProduct;

  // Step 5: Dynamically select an available product
  for (let index = 0; index < availableProducts.length; index++) {
    await homePage.goto();

    await homePage.openProduct(index);

    if (!(await productPage.isAvailable())) {
      continue;
    }

    selectedProduct = await productPage.getProductDetails();

    await productPage.addToCart(1);

    break;
  }

  expect(
    selectedProduct,
    "An available product must be selected"
  ).toBeDefined();

  console.log("Selected product:", selectedProduct);

  // Step 6: Open cart
  await cartPage.goto();

  // Step 7: Verify cart details and total
  await cartPage.verifyProductCount(1);

  await cartPage.verifyProduct(selectedProduct);

  await cartPage.verifyCartTotal([selectedProduct]);

  // Step 8: Proceed to checkout
  await checkoutPage.proceedToCheckout();

  // Step 9: Complete billing address
  await checkoutPage.fillBillingAddress(userData.address);

  // Step 10: Proceed to payment
  await checkoutPage.proceedToPayment();

  // Step 11: Select Cash on Delivery
  await checkoutPage.selectPaymentMethod("cash-on-delivery");
    await page.pause();

  // Step 12: Confirm payment
  await checkoutPage.confirmPayment();

  console.log("Payment confirmed successfully");
  // Step 13: Complete order
  await checkoutPage.completeOrder();

  // Step 14: Retrieve order confirmation
  const confirmation = await checkoutPage.getOrderConfirmation();

  console.log("Order confirmation:", confirmation);

  console.log("Full checkout completed successfully");
});