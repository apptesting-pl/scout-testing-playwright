import { defineConfig, devices } from '@playwright/test';

/**
 * ScoutReport Playwright Configuration
 * 
 * Projects:
 * - api: API-level tests (no browser needed)
 * - scout-mobile: Scout interface on mobile viewport (Chrome Android)
 * - operator-desktop: Operator interface on desktop viewport (Chrome)
 * - admin-desktop: Admin interface on desktop viewport (Chrome)
 * - e2e-cross-role: End-to-end flows spanning multiple roles
 */
export default defineConfig({
    testDir: './specs',
    fullyParallel: false, // Sequential for stateful tests
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: 1,
    reporter: [
        ['html', { outputFolder: '../reports/html' }],
        ['json', { outputFile: '../reports/results.json' }],
        ['list'],
    ],
    timeout: 30_000,
    expect: { timeout: 10_000 },

    use: {
        baseURL: process.env.FRONTEND_URL || 'http://localhost:8000',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: 'on-first-retry',
        actionTimeout: 10_000,
    },

    projects: [
        // ── API Tests (no browser) ──────────────────
        {
            name: 'api',
            testDir: './specs/api',
            use: {
                baseURL: process.env.API_URL || 'http://localhost:8080',
            },
        },

        // ── Scout: Mobile Browser ───────────────────
        {
            name: 'scout-mobile',
            testDir: './specs/scout',
            use: {
                ...devices['Pixel 5'],
                viewport: { width: 393, height: 851 },
            },
        },

        // ── Operator: Desktop Browser ───────────────
        {
            name: 'operator-desktop',
            testDir: './specs/operator',
            use: {
                ...devices['Desktop Chrome'],
                viewport: { width: 1440, height: 900 },
            },
        },

        // ── Admin: Desktop Browser ──────────────────
        {
            name: 'admin-desktop',
            testDir: './specs/admin',
            use: {
                ...devices['Desktop Chrome'],
                viewport: { width: 1440, height: 900 },
            },
        },

        // ── Auth: Both viewports ────────────────────
        {
            name: 'auth',
            testDir: './specs/auth',
            use: {
                ...devices['Desktop Chrome'],
            },
        },

        // ── E2E Cross-Role Flows ────────────────────
        {
            name: 'e2e-cross-role',
            testDir: './specs/e2e',
            use: {
                ...devices['Desktop Chrome'],
                viewport: { width: 1440, height: 900 },
            },
        },
    ],
});
