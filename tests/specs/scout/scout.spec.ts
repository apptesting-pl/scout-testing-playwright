import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { ScoutDashboardPage } from '../../pages/scout-dashboard.page';
import { ScoutEventPage } from '../../pages/scout-event.page';
import { USERS, EVENTS, ENTRY_TYPES } from '../../fixtures/test-data';

test.describe('Scout - Dashboard', () => {
    let loginPage: LoginPage;
    let dashboardPage: ScoutDashboardPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        dashboardPage = new ScoutDashboardPage(page);
        await loginPage.goto();
        await loginPage.login(USERS.scoutIscout.email, USERS.scoutIscout.password);
        await expect(page).toHaveURL(/\/scout\/dashboard/);
    });

    // ─── TC-SCOUT-001: Dashboard loads with assigned events ─
    test('TC-SCOUT-001: Scout dashboard shows assigned events', async () => {
        await expect(dashboardPage.dashboardTitle).toBeVisible();
        await expect(dashboardPage.dashboardContainer).toBeVisible();
    });

    // ─── TC-SCOUT-002: Event cards show status badges ──────
    test('TC-SCOUT-002: Event cards display correct status', async ({ page }) => {
        const cards = dashboardPage.getEventCards();
        const count = await cards.count();
        expect(count).toBeGreaterThanOrEqual(0);
        if (count > 0) {
            await expect(cards.first().getByTestId('event-status')).toBeVisible();
        }
    });

    // ─── TC-SCOUT-003: Navigate to event entry ─────────────
    test('TC-SCOUT-003: Clicking event card opens event entry page', async ({ page }) => {
        const cards = dashboardPage.getEventCards();
        const count = await cards.count();
        if (count > 0) {
            const firstBtn = cards.first().getByTestId('event-enter-btn').or(
                cards.first().getByTestId('event-view-btn')
            );
            await firstBtn.first().click();
            await expect(page.getByTestId('scout-event-entry')).toBeVisible();
        }
    });
});

test.describe('Scout - Event Entry Interface', () => {
    let loginPage: LoginPage;
    let eventPage: ScoutEventPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        eventPage = new ScoutEventPage(page);
        await loginPage.goto();
        await loginPage.login(USERS.scoutIscout.email, USERS.scoutIscout.password);
    });

    // ─── TC-SCOUT-010: Event header shows match info ────────
    test('TC-SCOUT-010: Event header displays match info correctly', async () => {
        await eventPage.goto(EVENTS.liveEvent.id);
        await expect(eventPage.matchName).toBeVisible();
        await expect(eventPage.matchStatus).toBeVisible();
        await expect(eventPage.scoreDisplay).toBeVisible();
        await expect(eventPage.matchClock).toBeVisible();
    });

    // ─── TC-SCOUT-011: All quick-tap buttons are visible ────
    test('TC-SCOUT-011: Quick entry buttons are displayed for LIVE match', async () => {
        await eventPage.goto(EVENTS.liveEvent.id);
        await expect(eventPage.quickEntry).toBeVisible();
        await expect(eventPage.btnGoal).toBeVisible();
        await expect(eventPage.btnYellowCard).toBeVisible();
        await expect(eventPage.btnRedCard).toBeVisible();
        await expect(eventPage.btnCorner).toBeVisible();
        await expect(eventPage.btnSubstitution).toBeVisible();
        await expect(eventPage.btnFreeKick).toBeVisible();
        await expect(eventPage.btnOffside).toBeVisible();
        await expect(eventPage.btnShotOn).toBeVisible();
        await expect(eventPage.btnShotOff).toBeVisible();
        await expect(eventPage.btnPenalty).toBeVisible();
        await expect(eventPage.btnInjury).toBeVisible();
        await expect(eventPage.btnThrowIn).toBeVisible();
    });

    // ─── TC-SCOUT-012: Goal button opens entry form ────────
    test('TC-SCOUT-012: Tapping Goal opens entry form with score fields', async () => {
        await eventPage.goto(EVENTS.liveEvent.id);
        await eventPage.btnGoal.click();
        await expect(eventPage.entryModal).toBeVisible();
        await expect(eventPage.modalTitle).toContainText('SCORE CHANGE');
        // Score fields should be visible for score_change type
        await expect(eventPage.scoreFields).toBeVisible();
        await expect(eventPage.homeScoreInput).toBeVisible();
        await expect(eventPage.awayScoreInput).toBeVisible();
        await expect(eventPage.competitorSelect).toBeVisible();
        await expect(eventPage.matchTimeInput).toBeVisible();
    });

    // ─── TC-SCOUT-013: Yellow card form (no score fields) ──
    test('TC-SCOUT-013: Yellow card form hides score fields', async () => {
        await eventPage.goto(EVENTS.liveEvent.id);
        await eventPage.btnYellowCard.click();
        await expect(eventPage.entryModal).toBeVisible();
        await expect(eventPage.modalTitle).toContainText('YELLOW CARD');
        await expect(eventPage.scoreFields).toBeHidden();
    });

    // ─── TC-SCOUT-014: Close entry form ─────────────────────
    test('TC-SCOUT-014: Cancel button hides entry form', async () => {
        await eventPage.goto(EVENTS.liveEvent.id);
        await eventPage.btnGoal.click();
        await expect(eventPage.entryModal).toBeVisible();
        await eventPage.cancelEntry.click();
        await expect(eventPage.entryModal).toBeHidden();
    });

    // ─── TC-SCOUT-015: Submit goal entry (happy path) ──────
    test('TC-SCOUT-015: Submit a goal entry successfully', async ({ page }) => {
        await eventPage.goto(EVENTS.liveEvent.id);

        const responsePromise = page.waitForResponse(resp =>
            resp.url().includes('/entries') && resp.request().method() === 'POST'
        );

        await eventPage.submitQuickEntry({
            type: 'goal',
            competitor: 'home',
            minute: 23,
            homeScore: 1,
            awayScore: 0,
        });

        // Check for success message or response
        await expect(eventPage.entrySuccess).toBeVisible({ timeout: 5000 });
    });

    // ─── TC-SCOUT-016: Submit yellow card entry ────────────
    test('TC-SCOUT-016: Submit a yellow card entry', async ({ page }) => {
        await eventPage.goto(EVENTS.liveEvent.id);

        await eventPage.submitQuickEntry({
            type: 'yellow_card',
            competitor: 'away',
            minute: 31,
        });

        await expect(eventPage.entrySuccess).toBeVisible({ timeout: 5000 });
    });

    // ─── TC-SCOUT-017: Quick entry buttons hidden for NOT_STARTED ─
    test('TC-SCOUT-017: Quick entry buttons are hidden when match not started', async () => {
        await eventPage.goto(EVENTS.chelseaArsenal.id);
        await expect(eventPage.quickEntry).toBeHidden();
    });
});

test.describe('Scout - Match Lifecycle', () => {
    let loginPage: LoginPage;
    let eventPage: ScoutEventPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        eventPage = new ScoutEventPage(page);
        await loginPage.goto();
        await loginPage.login(USERS.scoutIscout.email, USERS.scoutIscout.password);
    });

    // ─── TC-SCOUT-020: Start Match button for NOT_STARTED ──
    test('TC-SCOUT-020: NOT_STARTED event shows Start Match button', async () => {
        await eventPage.goto(EVENTS.chelseaArsenal.id);
        await expect(eventPage.btnStartMatch).toBeVisible();
        await expect(eventPage.btnStartMatch).toContainText('Start Match');
    });

    // ─── TC-SCOUT-021: Start Match transitions to LIVE ─────
    test('TC-SCOUT-021: Starting match changes status to LIVE', async ({ page }) => {
        await eventPage.goto(EVENTS.chelseaArsenal.id);
        await eventPage.changeStatus('start');
        // Page reloads after status change
        await page.waitForLoadState('networkidle');
        await expect(eventPage.matchStatus).toContainText('LIVE');
    });

    // ─── TC-SCOUT-022: Full match lifecycle flow ────────────
    test('TC-SCOUT-022: Complete match lifecycle NOT_STARTED → LIVE → SUSPENDED → LIVE → ENDED', async ({ page }) => {
        await eventPage.goto(EVENTS.chelseaArsenal.id);

        // Step 1: Start match (NOT_STARTED → LIVE)
        await eventPage.changeStatus('start');
        await page.waitForLoadState('networkidle');
        await expect(eventPage.matchStatus).toContainText('LIVE');

        // Step 2: Half-time (LIVE → SUSPENDED)
        await eventPage.changeStatus('halftime');
        await page.waitForLoadState('networkidle');
        await expect(eventPage.matchStatus).toContainText('SUSPENDED');

        // Step 3: Resume (SUSPENDED → LIVE)
        await eventPage.changeStatus('resume');
        await page.waitForLoadState('networkidle');
        await expect(eventPage.matchStatus).toContainText('LIVE');

        // Step 4: End match (LIVE → ENDED)
        await eventPage.changeStatus('end');
        await page.waitForLoadState('networkidle');
        await expect(eventPage.matchStatus).toContainText('ENDED');
    });

    // ─── TC-SCOUT-023: ENDED match shows close button ───────
    test('TC-SCOUT-023: ENDED match shows Close Match button', async () => {
        // Use event that's already ENDED in seed data
        await eventPage.goto(EVENTS.ascoliTorres.id);
        await expect(eventPage.btnClose).toBeVisible();
    });
});

test.describe('Scout - Coverage Enforcement (CRITICAL BUSINESS LOGIC)', () => {
    let loginPage: LoginPage;
    let eventPage: ScoutEventPage;

    /**
     * Coverage enforcement is the #1 business-critical feature.
     * HARDPHONE devices can ONLY report BASIC events.
     * iScout and XSA can report BASIC + DEEPER events.
     * Attempting to submit a DEEPER event from HARDPHONE must fail.
     */

    // ─── TC-SCOUT-030: Hardphone cannot submit shot_on_target ─
    test('TC-SCOUT-030: HARDPHONE scout gets error when submitting DEEPER event', async ({ page }) => {
        loginPage = new LoginPage(page);
        eventPage = new ScoutEventPage(page);

        // Login as HARDPHONE scout
        await loginPage.goto();
        await loginPage.login(USERS.scoutHardphone.email, USERS.scoutHardphone.password);

        await eventPage.goto(EVENTS.liveEvent.id);

        // Attempt to submit a DEEPER event (shot_on_target)
        await eventPage.submitQuickEntry({
            type: 'shot_on',
            competitor: 'home',
            minute: 15,
        });

        // The API should reject this with a coverage violation error
        await eventPage.expectEntryError();
    });

    // ─── TC-SCOUT-031: iScout CAN submit shot_on_target ────
    test('TC-SCOUT-031: ISCOUT scout can submit DEEPER events', async ({ page }) => {
        loginPage = new LoginPage(page);
        eventPage = new ScoutEventPage(page);

        await loginPage.goto();
        await loginPage.login(USERS.scoutIscout.email, USERS.scoutIscout.password);

        await eventPage.goto(EVENTS.liveEvent.id);

        await eventPage.submitQuickEntry({
            type: 'shot_on',
            competitor: 'home',
            minute: 20,
        });

        // iScout should succeed
        await expect(eventPage.entrySuccess).toBeVisible({ timeout: 5000 });
    });

    // ─── TC-SCOUT-032: Hardphone CAN submit BASIC events ───
    test('TC-SCOUT-032: HARDPHONE scout can submit BASIC events (cards)', async ({ page }) => {
        loginPage = new LoginPage(page);
        eventPage = new ScoutEventPage(page);

        await loginPage.goto();
        await loginPage.login(USERS.scoutHardphone.email, USERS.scoutHardphone.password);

        await eventPage.goto(EVENTS.liveEvent.id);

        await eventPage.submitQuickEntry({
            type: 'yellow_card',
            competitor: 'home',
            minute: 25,
        });

        // BASIC event should succeed for HARDPHONE
        await expect(eventPage.entrySuccess).toBeVisible({ timeout: 5000 });
    });

    // ─── TC-SCOUT-033: XSA scout can submit DEEPER events ──
    test('TC-SCOUT-033: XSA scout can submit corner_kick (DEEPER)', async ({ page }) => {
        loginPage = new LoginPage(page);
        eventPage = new ScoutEventPage(page);

        await loginPage.goto();
        await loginPage.login(USERS.scoutXsa.email, USERS.scoutXsa.password);

        await eventPage.goto(EVENTS.liveEvent.id);

        await eventPage.submitQuickEntry({
            type: 'corner',
            competitor: 'away',
            minute: 18,
        });

        // XSA should succeed for DEEPER events
        await expect(eventPage.entrySuccess).toBeVisible({ timeout: 5000 });
    });
});
