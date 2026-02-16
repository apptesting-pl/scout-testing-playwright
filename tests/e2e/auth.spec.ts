import { test, expect, TEST_USERS } from './fixtures/scoutreport.fixture';

test.describe('Authentication', () => {

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('should display login form on initial load', async ({ loginPage }) => {
    await expect(loginPage.emailInput()).toBeVisible();
    await expect(loginPage.passwordInput()).toBeVisible();
    await expect(loginPage.loginBtn()).toBeVisible();
  });

  test('should login successfully as scout', async ({ loginPage, dashboard }) => {
    await loginPage.loginAs('scout');
    await expect(dashboard.userNameDisplay()).toHaveText('Luigi Bianchi');
    await expect(dashboard.roleDisplay()).toHaveText('SCOUT');
  });

  test('should login successfully as operator', async ({ loginPage, dashboard }) => {
    await loginPage.loginAs('operator');
    await expect(dashboard.userNameDisplay()).toHaveText('Marco Rossi');
    await expect(dashboard.roleDisplay()).toHaveText('OPERATOR');
  });

  test('should login successfully as admin', async ({ loginPage, dashboard }) => {
    await loginPage.loginAs('admin');
    await expect(dashboard.userNameDisplay()).toHaveText('System Admin');
    await expect(dashboard.roleDisplay()).toHaveText('ADMIN');
  });

  test('should show error on invalid credentials', async ({ loginPage }) => {
    await loginPage.login('wrong@email.com', 'wrongpassword');
    await expect(loginPage.errorMsg()).toBeVisible();
    await expect(loginPage.errorMsg()).toContainText('Invalid credentials');
  });

  test('should show error on empty fields', async ({ loginPage }) => {
    await loginPage.emailInput().fill('');
    await loginPage.passwordInput().fill('');
    await loginPage.loginBtn().click();
    // API should reject empty credentials
    await expect(loginPage.errorMsg()).toBeVisible();
  });

  test('should allow login via Enter key', async ({ loginPage, dashboard }) => {
    await loginPage.emailInput().fill(TEST_USERS.scout.email);
    await loginPage.passwordInput().fill(TEST_USERS.scout.password);
    await loginPage.passwordInput().press('Enter');
    await expect(dashboard.userNameDisplay()).toBeVisible();
  });
});
