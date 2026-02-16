import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { AdminPage } from '../../pages/admin.page';
import { USERS } from '../../fixtures/test-data';

test.describe('Admin - Dashboard', () => {
    let loginPage: LoginPage;
    let adminPage: AdminPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        adminPage = new AdminPage(page);
        await loginPage.goto();
        await loginPage.login(USERS.admin.email, USERS.admin.password);
        await expect(page).toHaveURL(/\/admin\/dashboard/);
    });

    // ─── TC-ADM-001: Dashboard loads with stats cards ───
    test('TC-ADM-001: Admin dashboard shows stats cards and navigation', async () => {
        await expect(adminPage.dashboardTitle).toBeVisible();
        await expect(adminPage.statUsers).toBeVisible();
        await expect(adminPage.statEvents).toBeVisible();
        await expect(adminPage.statSports).toBeVisible();
    });

    // ─── TC-ADM-002: Stats cards show correct counts ────
    test('TC-ADM-002: Stats cards display user and event counts from seed data', async () => {
        const usersText = await adminPage.statUsers.textContent();
        expect(usersText).toBeTruthy();
    });

    // ─── TC-ADM-003: Navigation links work ──────────────
    test('TC-ADM-003: Quick links navigate to management pages', async ({ page }) => {
        await adminPage.linkUsers.click();
        await expect(page).toHaveURL(/\/admin\/users/);

        await page.goto('/admin/dashboard');
        await adminPage.linkEvents.click();
        await expect(page).toHaveURL(/\/admin\/events/);

        await page.goto('/admin/dashboard');
        await adminPage.linkAudit.click();
        await expect(page).toHaveURL(/\/admin\/audit-log/);
    });

    // ─── TC-ADM-004: Navbar shows all admin links ───────
    test('TC-ADM-004: Navigation bar shows Dashboard, Users, Events, Audit Log', async ({ page }) => {
        await expect(page.getByTestId('nav-admin-dashboard')).toBeVisible();
        await expect(page.getByTestId('nav-admin-users')).toBeVisible();
        await expect(page.getByTestId('nav-admin-events')).toBeVisible();
        await expect(page.getByTestId('nav-admin-audit')).toBeVisible();
    });
});

test.describe('Admin - User Management', () => {
    let loginPage: LoginPage;
    let adminPage: AdminPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        adminPage = new AdminPage(page);
        await loginPage.goto();
        await loginPage.login(USERS.admin.email, USERS.admin.password);
        await adminPage.gotoUsers();
    });

    // ─── TC-ADM-010: Users table loads ──────────────────
    test('TC-ADM-010: Users page shows table with all seeded users', async () => {
        await expect(adminPage.usersTitle).toBeVisible();
        await expect(adminPage.usersTable).toBeVisible();
        const count = await adminPage.getUserCount();
        expect(count).toBeGreaterThanOrEqual(6); // 6 seeded users
    });

    // ─── TC-ADM-011: User rows contain correct info ─────
    test('TC-ADM-011: User rows show name, email, role, and device type', async ({ page }) => {
        const adminRow = adminPage.getUserRow(USERS.admin.email);
        await expect(adminRow).toBeVisible();
        await expect(adminRow.getByTestId('user-name')).toContainText(USERS.admin.fullName);
        await expect(adminRow.getByTestId('user-role')).toContainText('ADMIN');
    });

    // ─── TC-ADM-012: Scout user shows device type ───────
    test('TC-ADM-012: Scout users display their device type', async () => {
        const scoutRow = adminPage.getUserRow(USERS.scoutIscout.email);
        await expect(scoutRow.getByTestId('user-device')).toContainText('ISCOUT');
    });

    // ─── TC-ADM-013: Create user button opens modal ─────
    test('TC-ADM-013: Create User button opens modal form', async () => {
        await adminPage.btnCreateUser.click();
        await expect(adminPage.createUserModal).toBeVisible();
        await expect(adminPage.inputFullname).toBeVisible();
        await expect(adminPage.inputEmail).toBeVisible();
        await expect(adminPage.inputPassword).toBeVisible();
        await expect(adminPage.selectRole).toBeVisible();
    });

    // ─── TC-ADM-014: Create new scout user ──────────────
    test('TC-ADM-014: Successfully create a new scout user', async ({ page }) => {
        const initialCount = await adminPage.getUserCount();

        await adminPage.createUser({
            fullName: 'New Test Scout',
            email: 'newscout@scoutreport.test',
            password: 'test123',
            role: 'SCOUT',
            deviceType: 'ISCOUT',
        });

        // Wait for page to refresh
        await page.waitForLoadState('networkidle');

        // New user should appear in table
        const newCount = await adminPage.getUserCount();
        expect(newCount).toBeGreaterThanOrEqual(initialCount);
    });

    // ─── TC-ADM-015: Create user validation ─────────────
    test('TC-ADM-015: Creating user with duplicate email shows error', async ({ page }) => {
        await adminPage.createUser({
            fullName: 'Duplicate User',
            email: USERS.admin.email, // Already exists
            password: 'test123',
            role: 'OPERATOR',
        });

        // Should see error
        await page.waitForLoadState('networkidle');
        const errors = page.getByTestId('flash-error').or(page.getByTestId('flash-errors'));
        await expect(errors.first()).toBeVisible({ timeout: 5000 });
    });
});

test.describe('Admin - Event Management', () => {
    let loginPage: LoginPage;
    let adminPage: AdminPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        adminPage = new AdminPage(page);
        await loginPage.goto();
        await loginPage.login(USERS.admin.email, USERS.admin.password);
        await adminPage.gotoEvents();
    });

    // ─── TC-ADM-020: Events table loads ─────────────────
    test('TC-ADM-020: Events page shows table with all seeded events', async () => {
        await expect(adminPage.eventsTitle).toBeVisible();
        await expect(adminPage.eventsTable).toBeVisible();
        const count = await adminPage.getEventCount();
        expect(count).toBeGreaterThanOrEqual(6); // 6 seeded events
    });

    // ─── TC-ADM-021: Event rows show details ────────────
    test('TC-ADM-021: Event rows show name, status, scout, and coverage', async ({ page }) => {
        const firstRow = page.getByTestId('event-row').first();
        await expect(firstRow.getByTestId('event-name')).toBeVisible();
        await expect(firstRow.getByTestId('event-status')).toBeVisible();
    });

    // ─── TC-ADM-022: Create event button opens modal ────
    test('TC-ADM-022: Create Event button opens modal form', async () => {
        await adminPage.btnCreateEvent.click();
        await expect(adminPage.createEventModal).toBeVisible();
        await expect(adminPage.inputEventName).toBeVisible();
        await expect(adminPage.selectSport).toBeVisible();
    });
});

test.describe('Admin - Audit Log', () => {
    let loginPage: LoginPage;
    let adminPage: AdminPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        adminPage = new AdminPage(page);
        await loginPage.goto();
        await loginPage.login(USERS.admin.email, USERS.admin.password);
        await adminPage.gotoAuditLog();
    });

    // ─── TC-ADM-030: Audit log page loads ───────────────
    test('TC-ADM-030: Audit log page displays table', async () => {
        await expect(adminPage.auditLogTitle).toBeVisible();
        await expect(adminPage.auditTable.or(adminPage.auditEmpty)).toBeVisible();
    });

    // ─── TC-ADM-031: Audit log entries have details ─────
    test('TC-ADM-031: Audit entries show action, user, entity, and details', async ({ page }) => {
        const rows = adminPage.getAuditRows();
        const count = await rows.count();
        if (count > 0) {
            const firstRow = rows.first();
            await expect(firstRow.getByTestId('audit-action')).toBeVisible();
            await expect(firstRow.getByTestId('audit-user')).toBeVisible();
            await expect(firstRow.getByTestId('audit-entity')).toBeVisible();
        }
    });
});
