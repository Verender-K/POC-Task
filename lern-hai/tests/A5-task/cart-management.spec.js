import { test, expect } from "@playwright/test";
import { HomePage } from "../../pages/HomePage.js";
import { ProductPage } from "../../pages/ProductPage.js";
import { CartPage } from "../../pages/CartPage.js";

test("Add multiple products to cart, change quantities and verify totals", async ({
  page,
}) => {
  // Initialize Page Objects
  const homePage = new HomePage(page);
  const productPage = new ProductPage(page);
  const cartPage = new CartPage(page);

  const products = [];

  // Step 1: Open homepage
  await homePage.goto();

  // Step 2: Dynamically select two available products
  const availableProducts = await homePage.getProductNames();

  for (
    let index = 0;
    index < availableProducts.length && products.length < 2;
    index++
  ) {
    await homePage.goto();

    await homePage.openProduct(index);

    if (!(await productPage.isAvailable())) {
      continue;
    }

    const product = await productPage.getProductDetails();

    // Avoid adding duplicate products
    if (products.some((item) => item.name === product.name)) {
      continue;
    }

    // Add product to cart
    await productPage.addToCart(products.length + 1);

    products.push(product);

    console.log("Product added:", product);
  }

  expect(products).toHaveLength(2);

  // Step 3: Open shopping cart
  await cartPage.goto();

  // Step 4: Verify both products are displayed
  await cartPage.verifyProductCount(2);

  // Step 5: Verify initial product details
  for (const product of products) {
    await cartPage.verifyProduct(product);
  }

  // Step 6: Verify initial cart total
  await cartPage.verifyCartTotal(products);

  // Step 7: Update first product quantity to 3
  await cartPage.updateQuantity(products[0].name, 3);

  products[0].quantity = 3;

  await cartPage.verifyProduct(products[0]);

  await cartPage.verifyCartTotal(products);

  // Step 8: Update second product quantity to 2
  await cartPage.updateQuantity(products[1].name, 2);

  products[1].quantity = 2;

  // Step 9: Verify updated product details
  for (const product of products) {
    await cartPage.verifyProduct(product);
  }

  // Step 10: Verify final cart total
  await cartPage.verifyCartTotal(products);

  console.log("Final cart products:", products);

  console.log("Cart management verification successful");
});