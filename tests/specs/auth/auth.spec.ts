import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { USERS } from '../../fixtures/test-data';

test.describe('Authentication', () => {
    let loginPage: LoginPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.goto();
    });

    // ─── TC-AUTH-001: Login page renders correctly ──────
    test('TC-AUTH-001: Login page displays all required elements', async () => {
        await loginPage.expectLoginPage();
        await expect(loginPage.loginButton).toBeEnabled();
        await expect(loginPage.emailInput).toHaveAttribute('type', 'email');
        await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
        await expect(loginPage.testAccountsSection).toBeVisible();
    });

    // ─── TC-AUTH-002: Successful admin login ────────────
    test('TC-AUTH-002: Admin login redirects to admin dashboard', async ({ page }) => {
        await loginPage.login(USERS.admin.email, USERS.admin.password);
        await expect(page).toHaveURL(/\/admin\/dashboard/);
        await expect(page.getByTestId('nav-user-info')).toContainText(USERS.admin.fullName);
        await expect(page.getByTestId('nav-user-role')).toContainText('ADMIN');
    });

    // ─── TC-AUTH-003: Successful operator login ─────────
    test('TC-AUTH-003: Operator login redirects to operator dashboard', async ({ page }) => {
        await loginPage.login(USERS.operator1.email, USERS.operator1.password);
        await expect(page).toHaveURL(/\/operator\/dashboard/);
        await expect(page.getByTestId('nav-user-role')).toContainText('OPERATOR');
    });

    // ─── TC-AUTH-004: Successful scout login ────────────
    test('TC-AUTH-004: Scout login redirects to scout dashboard', async ({ page }) => {
        await loginPage.login(USERS.scoutIscout.email, USERS.scoutIscout.password);
        await expect(page).toHaveURL(/\/scout\/dashboard/);
        await expect(page.getByTestId('nav-user-role')).toContainText('SCOUT');
        await expect(page.getByTestId('nav-device-type')).toContainText('ISCOUT');
    });

    // ─── TC-AUTH-005: Invalid credentials ───────────────
    test('TC-AUTH-005: Invalid password shows error message', async () => {
        await loginPage.login(USERS.admin.email, 'wrong_password');
        await loginPage.expectError('Invalid');
    });

    // ─── TC-AUTH-006: Non-existent email ────────────────
    test('TC-AUTH-006: Non-existent email shows error', async () => {
        await loginPage.login('nobody@test.com', 'anything');
        await loginPage.expectError();
    });

    // ─── TC-AUTH-007: Empty fields ──────────────────────
    test('TC-AUTH-007: Empty email field shows validation', async ({ page }) => {
        await loginPage.passwordInput.fill('password');
        await loginPage.loginButton.click();
        // HTML5 validation should prevent submission
        await loginPage.expectLoginPage(); // still on login
    });

    // ─── TC-AUTH-008: Empty password ────────────────────
    test('TC-AUTH-008: Empty password field shows validation', async () => {
        await loginPage.emailInput.fill(USERS.admin.email);
        await loginPage.loginButton.click();
        await loginPage.expectLoginPage();
    });

    // ─── TC-AUTH-009: Logout ────────────────────────────
    test('TC-AUTH-009: Logout clears session and redirects to login', async ({ page }) => {
        await loginPage.login(USERS.admin.email, USERS.admin.password);
        await expect(page).toHaveURL(/\/admin\/dashboard/);

        await page.getByTestId('nav-logout').click();
        await expect(page).toHaveURL(/\/login/);

        // Attempting to access protected page should redirect
        await page.goto('/admin/dashboard');
        await expect(page).toHaveURL(/\/login/);
    });

    // ─── TC-AUTH-010: Unauthenticated access protection ─
    test('TC-AUTH-010: Protected routes redirect to login when not authenticated', async ({ page }) => {
        await page.goto('/scout/dashboard');
        await expect(page).toHaveURL(/\/login/);

        await page.goto('/operator/dashboard');
        await expect(page).toHaveURL(/\/login/);

        await page.goto('/admin/dashboard');
        await expect(page).toHaveURL(/\/login/);
    });

    // ─── TC-AUTH-011: Role-based access control ─────────
    test('TC-AUTH-011: Scout cannot access operator pages', async ({ page }) => {
        await loginPage.login(USERS.scoutIscout.email, USERS.scoutIscout.password);
        await page.goto('/operator/dashboard');
        // Should get 403 or redirect
        await expect(page.locator('body')).not.toContainText('Operator Dashboard');
    });

    // ─── TC-AUTH-012: SQL injection attempt ─────────────
    test('TC-AUTH-012: SQL injection in email field is handled safely', async () => {
        await loginPage.login("admin@test.com' OR '1'='1", 'anything');
        await loginPage.expectError();
    });

    // ─── TC-AUTH-013: XSS attempt ───────────────────────
    test('TC-AUTH-013: XSS in email field is sanitized', async ({ page }) => {
        await loginPage.login('<script>alert("xss")</script>', 'anything');
        // Page should not execute script; should show error
        await loginPage.expectLoginPage();
    });
});
