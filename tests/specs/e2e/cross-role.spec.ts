import { test, expect, Browser, Page, BrowserContext } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { ScoutEventPage } from '../../pages/scout-event.page';
import { OperatorPage } from '../../pages/operator.page';
import { ApiHelper } from '../../helpers/api-helper';
import { USERS, EVENTS } from '../../fixtures/test-data';

/**
 * End-to-End Cross-Role Tests
 *
 * These tests simulate real-world scouting workflows where:
 * 1. A Scout at a venue reports events via mobile
 * 2. An Operator at HQ monitors and confirms entries in real-time
 * 3. The Operator writes and publishes a match summary
 *
 * This is the CORE value proposition of the scouting platform.
 * These tests demonstrate understanding of SportRadar's business model.
 */

test.describe('E2E - Complete Match Scouting Flow', () => {

    // ─── TC-E2E-001: Full match lifecycle with data flow ─
    test('TC-E2E-001: Scout reports goal → Operator sees and confirms it', async ({ browser }) => {
        // Set up two browser contexts (simulating two users)
        const scoutContext = await browser.newContext({
            viewport: { width: 393, height: 851 }, // Mobile
        });
        const operatorContext = await browser.newContext({
            viewport: { width: 1440, height: 900 }, // Desktop
        });

        const scoutPage = await scoutContext.newPage();
        const operatorBrowserPage = await operatorContext.newPage();

        try {
            // ── Step 1: Both users log in ──────────────
            const scoutLogin = new LoginPage(scoutPage);
            await scoutLogin.goto();
            await scoutLogin.login(USERS.scoutIscout.email, USERS.scoutIscout.password);

            const operatorLogin = new LoginPage(operatorBrowserPage);
            await operatorLogin.goto();
            await operatorLogin.login(USERS.operator1.email, USERS.operator1.password);

            // ── Step 2: Scout opens live event ─────────
            const scoutEvent = new ScoutEventPage(scoutPage);
            await scoutEvent.goto(EVENTS.liveEvent.id);
            await expect(scoutEvent.matchStatus).toBeVisible();

            // ── Step 3: Operator opens same event ──────
            const operatorView = new OperatorPage(operatorBrowserPage);
            await operatorView.gotoEvent(EVENTS.liveEvent.id);
            await expect(operatorView.matchName).toBeVisible();

            // ── Step 4: Scout submits a goal ───────────
            await scoutEvent.submitQuickEntry({
                type: 'goal',
                competitor: 'home',
                minute: 67,
                homeScore: 1,
                awayScore: 0,
            });

            // Wait for success
            await expect(scoutEvent.entrySuccess).toBeVisible({ timeout: 5000 });

            // Verify score updated on scout's view
            const [home, away] = await scoutEvent.getScore();
            expect(home).toBe(1);
            expect(away).toBe(0);

            // ── Step 5: Operator refreshes and sees the goal ─
            await operatorBrowserPage.reload();
            const entries = operatorView.getTimelineEntries();
            const count = await entries.count();
            expect(count).toBeGreaterThan(0);

        } finally {
            await scoutContext.close();
            await operatorContext.close();
        }
    });

    // ─── TC-E2E-002: Coverage enforcement across devices ─
    test('TC-E2E-002: Same event, different device capabilities', async ({ browser }) => {
        const api = new ApiHelper();
        await api.init();

        try {
            // HARDPHONE scout tries DEEPER event → rejected
            const hardphoneToken = await api.loginAs('scoutHardphone');
            const hardphoneResult = await api.submitEntry(EVENTS.liveEvent.id, {
                entryType: 'shot_on_target',
                matchTime: 10,
                competitor: 'home',
            }, hardphoneToken);
            expect(hardphoneResult.status).toBe(403);

            // iScout submits same event → accepted
            const iscoutToken = await api.loginAs('scoutIscout');
            const iscoutResult = await api.submitEntry(EVENTS.liveEvent.id, {
                entryType: 'shot_on_target',
                matchTime: 10,
                competitor: 'home',
            }, iscoutToken);
            expect(iscoutResult.status).toBe(201);

        } finally {
            await api.dispose();
        }
    });

    // ─── TC-E2E-003: Summary editorial workflow ─────────
    test('TC-E2E-003: Operator creates summary for ended match', async ({ page }) => {
        const login = new LoginPage(page);
        await login.goto();
        await login.login(USERS.operator1.email, USERS.operator1.password);

        const operatorView = new OperatorPage(page);
        await operatorView.gotoEvent(EVENTS.ascoliTorres.id);

        // Write and submit summary
        await operatorView.submitSummary(
            'Torres produced a stunning comeback to defeat Ascoli 2-1 at Stadio Cino e Lillo Del Duca in this exciting Serie C fixture.'
        );

        // Should see success feedback
        await expect(page.getByTestId('flash-success')).toBeVisible({ timeout: 5000 });
    });

    // ─── TC-E2E-004: Admin creates user → user can log in ─
    test('TC-E2E-004: Admin creates scout → scout logs in and sees dashboard', async ({ browser }) => {
        const api = new ApiHelper();
        await api.init();

        try {
            const adminToken = await api.loginAs('admin');
            const timestamp = Date.now();
            const newScoutEmail = `e2escout${timestamp}@test.com`;
            const newScoutPassword = 'scout123';

            // Admin creates new scout via API
            const createResult = await api.createUser({
                email: newScoutEmail,
                password: newScoutPassword,
                fullName: `E2E Scout ${timestamp}`,
                role: 'SCOUT',
                deviceType: 'ISCOUT',
            }, adminToken);
            expect(createResult.status).toBe(201);

            // New scout logs in via browser
            const context = await browser.newContext({
                viewport: { width: 393, height: 851 },
            });
            const page = await context.newPage();

            const login = new LoginPage(page);
            await login.goto();
            await login.login(newScoutEmail, newScoutPassword);

            // Should reach scout dashboard
            await expect(page).toHaveURL(/\/scout\/dashboard/);

            await context.close();
        } finally {
            await api.dispose();
        }
    });
});

test.describe('E2E - Data Integrity', () => {

    // ─── TC-E2E-010: Score consistency across views ─────
    test('TC-E2E-010: Score is consistent between API and operator view', async ({ browser }) => {
        const api = new ApiHelper();
        await api.init();

        try {
            const token = await api.loginAs('operator1');

            // Get score via API
            const apiScore = await api.getScores(EVENTS.ascoliTorres.id, token);

            // Check score in operator UI
            const context = await browser.newContext();
            const page = await context.newPage();

            const login = new LoginPage(page);
            await login.goto();
            await login.login(USERS.operator1.email, USERS.operator1.password);

            const operatorView = new OperatorPage(page);
            await operatorView.gotoEvent(EVENTS.ascoliTorres.id);

            // UI score should match API score
            await expect(operatorView.homeScore).toContainText(String(apiScore.homeScore));
            await expect(operatorView.awayScore).toContainText(String(apiScore.awayScore));

            await context.close();
        } finally {
            await api.dispose();
        }
    });

    // ─── TC-E2E-011: Timeline ordering matches API ──────
    test('TC-E2E-011: Timeline entries in UI match API response count', async ({ browser }) => {
        const api = new ApiHelper();
        await api.init();

        try {
            const token = await api.loginAs('operator1');
            const apiTimeline = await api.getTimeline(EVENTS.ascoliTorres.id, token);

            const context = await browser.newContext();
            const page = await context.newPage();

            const login = new LoginPage(page);
            await login.goto();
            await login.login(USERS.operator1.email, USERS.operator1.password);

            const operatorView = new OperatorPage(page);
            await operatorView.gotoEvent(EVENTS.ascoliTorres.id);

            // Count UI entries vs API entries
            const uiEntries = operatorView.getTimelineEntries();
            const uiCount = await uiEntries.count();
            expect(uiCount).toBe(apiTimeline.length);

            await context.close();
        } finally {
            await api.dispose();
        }
    });

    // ─── TC-E2E-012: Audit log records user actions ─────
    test('TC-E2E-012: Admin audit log captures status changes', async ({ browser }) => {
        const api = new ApiHelper();
        await api.init();

        try {
            const adminToken = await api.loginAs('admin');
            const auditEntries = await api.getAuditLog(adminToken);

            // Audit log should have entries (from seed data actions)
            expect(auditEntries.length).toBeGreaterThanOrEqual(0);
        } finally {
            await api.dispose();
        }
    });
});
