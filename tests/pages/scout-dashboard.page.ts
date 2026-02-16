import { Page, Locator, expect } from '@playwright/test';

/**
 * Scout Dashboard Page Object Model.
 * Test IDs match: resources/views/scout/dashboard.blade.php
 */
export class ScoutDashboardPage {
    readonly page: Page;
    readonly dashboardTitle: Locator;
    readonly dashboardContainer: Locator;
    readonly noEvents: Locator;

    constructor(page: Page) {
        this.page = page;
        this.dashboardTitle = page.getByTestId('scout-dashboard-title');
        this.dashboardContainer = page.getByTestId('scout-dashboard');
        this.noEvents = page.getByTestId('no-events');
    }

    async goto() {
        await this.page.goto('/scout/dashboard');
    }

    /** Get all event cards on the dashboard */
    getEventCards() {
        return this.page.getByTestId('event-card');
    }

    /** Get a specific event card by name */
    getEventByName(name: string) {
        return this.page.getByTestId('event-card').filter({
            has: this.page.getByTestId('event-name').filter({ hasText: name }),
        });
    }

    /** Click the Enter/View button for a specific event */
    async enterEvent(eventName: string) {
        const card = this.getEventByName(eventName);
        // Try "Enter" button first (for NOT_STARTED/LIVE), then "View" (for ENDED)
        const enterBtn = card.getByTestId('event-enter-btn');
        const viewBtn = card.getByTestId('event-view-btn');
        if (await enterBtn.isVisible()) {
            await enterBtn.click();
        } else {
            await viewBtn.click();
        }
    }

    async expectEventsVisible(count: number) {
        await expect(this.getEventCards()).toHaveCount(count);
    }

    async expectNoEvents() {
        await expect(this.noEvents).toBeVisible();
    }
}
