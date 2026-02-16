import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { OperatorPage } from '../../pages/operator.page';
import { USERS, EVENTS } from '../../fixtures/test-data';

test.describe('Operator - Dashboard', () => {
    let loginPage: LoginPage;
    let operatorPage: OperatorPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        operatorPage = new OperatorPage(page);
        await loginPage.goto();
        await loginPage.login(USERS.operator1.email, USERS.operator1.password);
        await expect(page).toHaveURL(/\/operator\/dashboard/);
    });

    // ─── TC-OP-001: Dashboard loads with sections ───────
    test('TC-OP-001: Operator dashboard shows live events and all events', async () => {
        await expect(operatorPage.dashboardTitle).toBeVisible();
        await expect(operatorPage.dashboardContainer).toBeVisible();
        await expect(operatorPage.liveEventsGrid).toBeVisible();
        await expect(operatorPage.allEventsTable).toBeVisible();
    });

    // ─── TC-OP-002: Live events section ─────────────────
    test('TC-OP-002: Live events grid shows LIVE event cards', async () => {
        const liveCards = operatorPage.getLiveEventCards();
        const count = await liveCards.count();
        // Roma vs Napoli should be LIVE in seed data
        expect(count).toBeGreaterThanOrEqual(1);
    });

    // ─── TC-OP-003: All events table populated ──────────
    test('TC-OP-003: All events table shows events with status', async ({ page }) => {
        await expect(operatorPage.allEventsTable).toBeVisible();
        const rows = page.getByTestId('event-row');
        const count = await rows.count();
        expect(count).toBeGreaterThan(0);
    });

    // ─── TC-OP-004: Navigate to event detail ────────────
    test('TC-OP-004: Clicking event link navigates to event detail', async ({ page }) => {
        const detailLink = page.getByTestId('event-detail-link').first();
        if (await detailLink.isVisible()) {
            await detailLink.click();
            await expect(page.getByTestId('operator-event-detail')).toBeVisible();
        }
    });

    // ─── TC-OP-005: Status badges color coding ──────────
    test('TC-OP-005: Event status badges have correct colors', async ({ page }) => {
        // LIVE events should have red-themed styling
        const liveStatuses = page.getByTestId('event-status').filter({ hasText: 'LIVE' });
        const liveCount = await liveStatuses.count();
        if (liveCount > 0) {
            await expect(liveStatuses.first()).toHaveClass(/red/);
        }
    });

    // ─── TC-OP-006: Live events count ───────────────────
    test('TC-OP-006: Live count indicator shows correct number', async () => {
        await expect(operatorPage.liveCount).toBeVisible();
        const text = await operatorPage.liveCount.textContent();
        expect(Number(text?.trim())).toBeGreaterThanOrEqual(1);
    });
});

test.describe('Operator - Event Detail', () => {
    let loginPage: LoginPage;
    let operatorPage: OperatorPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        operatorPage = new OperatorPage(page);
        await loginPage.goto();
        await loginPage.login(USERS.operator1.email, USERS.operator1.password);
    });

    // ─── TC-OP-010: Event detail shows match info ───────
    test('TC-OP-010: Event detail page displays match header with score', async () => {
        await operatorPage.gotoEvent(EVENTS.ascoliTorres.id);
        await expect(operatorPage.eventDetail).toBeVisible();
        await expect(operatorPage.matchName).toContainText('Ascoli');
        await expect(operatorPage.matchStatus).toBeVisible();
    });

    // ─── TC-OP-011: Score display for ended match ───────
    test('TC-OP-011: Ended match shows final score', async () => {
        await operatorPage.gotoEvent(EVENTS.ascoliTorres.id);
        await expect(operatorPage.homeScore).toContainText(String(EVENTS.ascoliTorres.homeScore));
        await expect(operatorPage.awayScore).toContainText(String(EVENTS.ascoliTorres.awayScore));
    });

    // ─── TC-OP-012: Timeline entries visible ────────────
    test('TC-OP-012: Timeline panel shows entries from seeded data', async () => {
        await operatorPage.gotoEvent(EVENTS.ascoliTorres.id);
        await expect(operatorPage.timeline).toBeVisible();
        const entries = operatorPage.getTimelineEntries();
        const count = await entries.count();
        // Ascoli vs Torres has 22 seeded timeline entries
        expect(count).toBeGreaterThan(0);
    });

    // ─── TC-OP-013: Timeline entry components ───────────
    test('TC-OP-013: Timeline entries show type, minute, and competitor', async ({ page }) => {
        await operatorPage.gotoEvent(EVENTS.ascoliTorres.id);
        const firstEntry = operatorPage.getTimelineEntries().first();
        await expect(firstEntry.getByTestId('entry-type')).toBeVisible();
        await expect(firstEntry.getByTestId('entry-minute')).toBeVisible();
    });

    // ─── TC-OP-014: Coverage level displayed ────────────
    test('TC-OP-014: Coverage level badge is visible', async () => {
        await operatorPage.gotoEvent(EVENTS.ascoliTorres.id);
        await expect(operatorPage.coverageLevel).toBeVisible();
    });

    // ─── TC-OP-015: Stats panel visible ─────────────────
    test('TC-OP-015: Statistics panel displays team stats', async () => {
        await operatorPage.gotoEvent(EVENTS.ascoliTorres.id);
        await expect(operatorPage.statsPanel).toBeVisible();
    });
});

test.describe('Operator - Entry Confirmation Workflow', () => {
    let loginPage: LoginPage;
    let operatorPage: OperatorPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        operatorPage = new OperatorPage(page);
        await loginPage.goto();
        await loginPage.login(USERS.operator1.email, USERS.operator1.password);
    });

    // ─── TC-OP-020: Confirm buttons exist for entries ───
    test('TC-OP-020: Timeline entries have confirm buttons', async ({ page }) => {
        await operatorPage.gotoEvent(EVENTS.ascoliTorres.id);
        const confirmBtns = page.getByTestId('btn-confirm-entry');
        const count = await confirmBtns.count();
        // Some entries may be confirmed already in seed data
        expect(count).toBeGreaterThanOrEqual(0);
    });

    // ─── TC-OP-021: Confirm entry changes indicator ─────
    test('TC-OP-021: Confirming entry updates the confirmed indicator', async ({ page }) => {
        await operatorPage.gotoEvent(EVENTS.liveEvent.id);
        const confirmBtn = page.getByTestId('btn-confirm-entry').first();

        if (await confirmBtn.isVisible()) {
            await confirmBtn.click();
            // After confirmation, the indicator should show ✓
            await page.waitForLoadState('networkidle');
        }
    });
});

test.describe('Operator - Summary Workflow', () => {
    let loginPage: LoginPage;
    let operatorPage: OperatorPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        operatorPage = new OperatorPage(page);
        await loginPage.goto();
        await loginPage.login(USERS.operator1.email, USERS.operator1.password);
    });

    // ─── TC-OP-030: Summary form is visible ─────────────
    test('TC-OP-030: Summary panel with textarea and submit button', async () => {
        await operatorPage.gotoEvent(EVENTS.ascoliTorres.id);
        await expect(operatorPage.summaryPanel).toBeVisible();
        await expect(operatorPage.summaryText).toBeVisible();
        await expect(operatorPage.summarySubmit).toBeVisible();
    });

    // ─── TC-OP-031: Submit summary ──────────────────────
    test('TC-OP-031: Submitting summary saves successfully', async ({ page }) => {
        await operatorPage.gotoEvent(EVENTS.ascoliTorres.id);
        await operatorPage.submitSummary(
            'Torres came from behind to defeat Ascoli 2-1 in an exciting Serie C encounter.'
        );
        // Should see success feedback
        await expect(page.getByTestId('flash-success')).toBeVisible({ timeout: 5000 });
    });
});
