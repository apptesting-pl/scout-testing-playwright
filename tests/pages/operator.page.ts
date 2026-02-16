import { Page, Locator, expect } from '@playwright/test';

/**
 * Operator Page Object Model.
 * Test IDs match: resources/views/operator/dashboard.blade.php
 *                 resources/views/operator/event-detail.blade.php
 */
export class OperatorPage {
    readonly page: Page;

    // ─── Dashboard ─────────────────────
    readonly dashboardTitle: Locator;
    readonly dashboardContainer: Locator;
    readonly liveEventsGrid: Locator;
    readonly liveCount: Locator;
    readonly allEventsTable: Locator;

    // ─── Event Detail ──────────────────
    readonly eventDetail: Locator;
    readonly eventHeader: Locator;
    readonly matchName: Locator;
    readonly matchStatus: Locator;
    readonly coverageLevel: Locator;
    readonly scoreDisplay: Locator;
    readonly homeScore: Locator;
    readonly awayScore: Locator;

    // Timeline
    readonly timelinePanel: Locator;
    readonly timeline: Locator;
    readonly timelineEmpty: Locator;

    // Stats
    readonly statsPanel: Locator;
    readonly eventStats: Locator;

    // Summary
    readonly summaryPanel: Locator;
    readonly summaryForm: Locator;
    readonly summaryText: Locator;
    readonly summarySubmit: Locator;

    constructor(page: Page) {
        this.page = page;

        // Dashboard
        this.dashboardTitle = page.getByTestId('operator-dashboard-title');
        this.dashboardContainer = page.getByTestId('operator-dashboard');
        this.liveEventsGrid = page.getByTestId('live-events-grid');
        this.liveCount = page.getByTestId('live-count');
        this.allEventsTable = page.getByTestId('all-events-table');

        // Event Detail
        this.eventDetail = page.getByTestId('operator-event-detail');
        this.eventHeader = page.getByTestId('event-header');
        this.matchName = page.getByTestId('match-name');
        this.matchStatus = page.getByTestId('match-status');
        this.coverageLevel = page.getByTestId('coverage-level');
        this.scoreDisplay = page.getByTestId('score-display');
        this.homeScore = page.getByTestId('home-score').first();
        this.awayScore = page.getByTestId('away-score').first();

        // Timeline
        this.timelinePanel = page.getByTestId('timeline-panel');
        this.timeline = page.getByTestId('timeline');
        this.timelineEmpty = page.getByTestId('timeline-empty');

        // Stats
        this.statsPanel = page.getByTestId('stats-panel');
        this.eventStats = page.getByTestId('event-stats');

        // Summary
        this.summaryPanel = page.getByTestId('summary-panel');
        this.summaryForm = page.getByTestId('summary-form');
        this.summaryText = page.getByTestId('summary-text');
        this.summarySubmit = page.getByTestId('summary-submit');
    }

    async gotoDashboard() {
        await this.page.goto('/operator/dashboard');
    }

    async gotoEvent(eventId: number) {
        await this.page.goto(`/operator/event/${eventId}`);
    }

    /** Get live event cards */
    getLiveEventCards() {
        return this.page.getByTestId('live-event-card');
    }

    /** Click on a specific event from the dashboard table */
    async openEvent(eventName: string) {
        const row = this.page.getByTestId('event-row').filter({
            has: this.page.getByTestId('event-name').filter({ hasText: eventName }),
        });
        await row.getByTestId('event-detail-link').click();
    }

    /** Get all timeline entries on event detail page */
    getTimelineEntries() {
        return this.page.getByTestId('timeline-entry');
    }

    /** Confirm an unconfirmed entry by index */
    async confirmEntry(index: number = 0) {
        const entry = this.getTimelineEntries().nth(index);
        await entry.getByTestId('btn-confirm-entry').click();
    }

    /** Check if an entry is confirmed */
    async isEntryConfirmed(index: number = 0): Promise<boolean> {
        const entry = this.getTimelineEntries().nth(index);
        const text = await entry.getByTestId('entry-confirmed').textContent();
        return text?.includes('✓') ?? false;
    }

    /** Submit a match summary */
    async submitSummary(text: string) {
        await this.summaryText.fill(text);
        await this.summarySubmit.click();
    }

    /** Get event row by name */
    getEventRow(eventName: string) {
        return this.page.getByTestId('event-row').filter({
            has: this.page.getByTestId('event-name').filter({ hasText: eventName }),
        });
    }

    /** Get event score from table row */
    async getEventScore(eventName: string): Promise<string> {
        const row = this.getEventRow(eventName);
        return (await row.getByTestId('event-score').textContent()) ?? '';
    }

    /** Get event status from table row */
    async getEventStatus(eventName: string): Promise<string> {
        const row = this.getEventRow(eventName);
        return (await row.getByTestId('event-status').textContent())?.trim() ?? '';
    }
}
