import { Page, Locator, expect } from '@playwright/test';

/**
 * Login Page Object Model.
 * Test IDs match: resources/views/auth/login.blade.php
 */
export class LoginPage {
    readonly page: Page;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly errorMessage: Locator;
    readonly validationError: Locator;
    readonly successMessage: Locator;
    readonly loginTitle: Locator;
    readonly loginForm: Locator;
    readonly testAccountsSection: Locator;

    constructor(page: Page) {
        this.page = page;
        this.emailInput = page.getByTestId('login-email');
        this.passwordInput = page.getByTestId('login-password');
        this.loginButton = page.getByTestId('login-submit');
        this.errorMessage = page.getByTestId('login-error');
        this.validationError = page.getByTestId('login-validation-error');
        this.successMessage = page.getByTestId('login-success');
        this.loginTitle = page.getByTestId('login-title');
        this.loginForm = page.getByTestId('login-form');
        this.testAccountsSection = page.getByTestId('login-test-accounts');
    }

    async goto() {
        await this.page.goto('/login');
    }

    async login(email: string, password: string) {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    async expectError(message?: string) {
        // Could be either login-error (session) or login-validation-error (Laravel validation)
        const hasError = await this.errorMessage.isVisible().catch(() => false);
        const hasValidation = await this.validationError.isVisible().catch(() => false);
        expect(hasError || hasValidation).toBeTruthy();
        if (message && hasError) {
            await expect(this.errorMessage).toContainText(message);
        }
        if (message && hasValidation) {
            await expect(this.validationError).toContainText(message);
        }
    }

    async expectLoginPage() {
        await expect(this.loginTitle).toBeVisible();
        await expect(this.emailInput).toBeVisible();
        await expect(this.passwordInput).toBeVisible();
    }
}
