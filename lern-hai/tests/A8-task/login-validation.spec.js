import { test } from "@playwright/test";
import { UserAPI } from "../../api/UserAPI.js";
import { generateUserData } from "../../utils/testData.js";
import { LoginPage } from "../../pages/LoginPage.js";
import { AccountPage } from "../../pages/AccountPage.js";

// Parameterized login scenarios
const loginScenarios = [
  {
    name: "Login with valid credentials",
    emailType: "valid",
    passwordType: "valid",
    expectedResult: "success",
    errors: [],
  },
  {
    name: "Login with incorrect password",
    emailType: "valid",
    passwordType: "invalid",
    expectedResult: "failure",
    errors: [
      {
        field: "login",
        message: /invalid email or password/i,
      },
    ],
  },
  {
    name: "Login with empty email and password",
    emailType: "empty",
    passwordType: "empty",
    expectedResult: "failure",
    errors: [
      {
        field: "email",
        message: /email is required/i,
      },
      {
        field: "password",
        message: /password is required/i,
      },
    ],
  },
  {
    name: "Login with empty email",
    emailType: "empty",
    passwordType: "valid",
    expectedResult: "failure",
    errors: [
      {
        field: "email",
        message: /email is required/i,
      },
    ],
  },
  {
    name: "Login with empty password",
    emailType: "valid",
    passwordType: "empty",
    expectedResult: "failure",
    errors: [
      {
        field: "password",
        message: /password is required/i,
      },
    ],
  },
  {
    name: "Login with invalid email format",
    emailType: "invalid",
    passwordType: "valid",
    expectedResult: "failure",
    errors: [
      {
        field: "email",
        message: /email format is invalid|invalid email|valid email/i,
      },
    ],
  },
];

test.describe("Parameterized login tests", () => {
  for (const scenario of loginScenarios) {
    test(scenario.name, async ({ request, page }) => {
      // Initialize API and Page Objects
      const userAPI = new UserAPI(request);
      const loginPage = new LoginPage(page);
      const accountPage = new AccountPage(page);

      // Step 1: Generate fresh customer data
      const userData = generateUserData();

      // Step 2: Register customer through API
      await userAPI.registerUser(userData);

      // Step 3: Prepare email test data
      const emailValues = {
        valid: userData.email,
        invalid: "invalid-email",
        empty: "",
      };

      // Prepare password test data
      const passwordValues = {
        valid: userData.password,
        invalid: `${userData.password}Wrong`,
        empty: "",
      };

      const email = emailValues[scenario.emailType];
      const password = passwordValues[scenario.passwordType];

      // Step 4: Open login page
      await loginPage.goto();

      // Step 5: Perform login
      await loginPage.login(email, password);

      // Step 6: Verify expected result
      if (scenario.expectedResult === "success") {
        await accountPage.verifyAccountPage();

        await accountPage.verifyLoggedInUser(
          userData.first_name,
          userData.last_name
        );
      } else {
        // Verify expected validation errors
        for (const error of scenario.errors) {
          switch (error.field) {
            case "email":
              await loginPage.verifyEmailError(error.message);
              break;

            case "password":
              await loginPage.verifyPasswordError(error.message);
              break;

            case "login":
              await loginPage.verifyLoginError(error.message);
              break;

            default:
              throw new Error(
                `Unknown validation field: ${error.field}`
              );
          }
        }

        // Verify user remains on login page
        await loginPage.verifyLoginBlocked();
      }

      console.log(`Scenario passed: ${scenario.name}`);
    });
  }
});