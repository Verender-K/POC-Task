import { expect } from "@playwright/test";

export class LoginPage {
  constructor(page) {
    this.page = page;

    // Login locators
    this.emailInput = page.getByTestId("email");
    this.passwordInput = page.getByTestId("password");
    this.loginButton = page.getByTestId("login-submit");

    // Validation locators
    this.emailError = page.getByTestId("email-error");
    this.passwordError = page.getByTestId("password-error");
    this.loginError = page.getByTestId("login-error");
  }

  // Open login page
  async goto() {
    await this.page.goto("/auth/login");
  }

  // Login with provided credentials
  async login(email, password) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  // Verify email validation error
  async verifyEmailError(expectedMessage) {
    await expect(this.emailError).toBeVisible();

    await expect(this.emailError).toContainText(expectedMessage);
  }

  // Verify password validation error
  async verifyPasswordError(expectedMessage) {
    await expect(this.passwordError).toBeVisible();

    await expect(this.passwordError).toContainText(expectedMessage);
  }

  // Verify invalid login credentials
  async verifyLoginError(expectedMessage) {
    await expect(this.loginError).toBeVisible();

    await expect(this.loginError).toContainText(expectedMessage);
  }

  // Verify unsuccessful login
  async verifyLoginBlocked() {
    await expect(this.page).toHaveURL(/\/auth\/login/);

    await expect(this.loginButton).toBeVisible();
  }
}