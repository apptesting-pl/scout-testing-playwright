import { Page, Locator, expect } from '@playwright/test';

/**
 * Scout Event Entry Page Object Model.
 * The core mobile scouting interface where scouts report play-by-play data.
 * Test IDs match: resources/views/scout/event-entry.blade.php
 */
export class ScoutEventPage {
    readonly page: Page;

    // Match Header
    readonly matchHeader: Locator;
    readonly matchName: Locator;
    readonly matchStatus: Locator;
    readonly matchCoverage: Locator;
    readonly homeScore: Locator;
    readonly awayScore: Locator;
    readonly scoreDisplay: Locator;
    readonly matchClock: Locator;

    // Status controls
    readonly statusControls: Locator;
    readonly btnStartMatch: Locator;
    readonly btnHalftime: Locator;
    readonly btnResume: Locator;
    readonly btnEndMatch: Locator;
    readonly btnClose: Locator;

    // Quick entry buttons
    readonly quickEntry: Locator;
    readonly entryButtons: Locator;
    readonly btnGoal: Locator;
    readonly btnYellowCard: Locator;
    readonly btnRedCard: Locator;
    readonly btnCorner: Locator;
    readonly btnFreeKick: Locator;
    readonly btnOffside: Locator;
    readonly btnSubstitution: Locator;
    readonly btnShotOn: Locator;
    readonly btnShotOff: Locator;
    readonly btnThrowIn: Locator;
    readonly btnPenalty: Locator;
    readonly btnInjury: Locator;

    // Entry form modal
    readonly entryModal: Locator;
    readonly modalTitle: Locator;
    readonly entryForm: Locator;
    readonly competitorSelect: Locator;
    readonly matchTimeInput: Locator;
    readonly periodSelect: Locator;
    readonly matchClockInput: Locator;
    readonly homeScoreInput: Locator;
    readonly awayScoreInput: Locator;
    readonly scoreFields: Locator;
    readonly posXInput: Locator;
    readonly posYInput: Locator;
    readonly submitEntry: Locator;
    readonly cancelEntry: Locator;
    readonly entryError: Locator;
    readonly entrySuccess: Locator;

    // Timeline
    readonly timelineSection: Locator;
    readonly timeline: Locator;
    readonly timelineEmpty: Locator;

    constructor(page: Page) {
        this.page = page;

        // Match Header
        this.matchHeader = page.getByTestId('match-header');
        this.matchName = page.getByTestId('match-name');
        this.matchStatus = page.getByTestId('match-status');
        this.matchCoverage = page.getByTestId('match-coverage');
        this.homeScore = page.getByTestId('home-score').first();
        this.awayScore = page.getByTestId('away-score').first();
        this.scoreDisplay = page.getByTestId('score-display');
        this.matchClock = page.getByTestId('match-clock');

        // Status controls
        this.statusControls = page.getByTestId('status-controls');
        this.btnStartMatch = page.getByTestId('btn-start-match');
        this.btnHalftime = page.getByTestId('btn-halftime');
        this.btnResume = page.getByTestId('btn-resume');
        this.btnEndMatch = page.getByTestId('btn-end-match');
        this.btnClose = page.getByTestId('btn-close');

        // Quick entry buttons
        this.quickEntry = page.getByTestId('quick-entry');
        this.entryButtons = page.getByTestId('entry-buttons');
        this.btnGoal = page.getByTestId('btn-goal');
        this.btnYellowCard = page.getByTestId('btn-yellow-card');
        this.btnRedCard = page.getByTestId('btn-red-card');
        this.btnCorner = page.getByTestId('btn-corner');
        this.btnFreeKick = page.getByTestId('btn-free-kick');
        this.btnOffside = page.getByTestId('btn-offside');
        this.btnSubstitution = page.getByTestId('btn-substitution');
        this.btnShotOn = page.getByTestId('btn-shot-on');
        this.btnShotOff = page.getByTestId('btn-shot-off');
        this.btnThrowIn = page.getByTestId('btn-throw-in');
        this.btnPenalty = page.getByTestId('btn-penalty');
        this.btnInjury = page.getByTestId('btn-injury');

        // Entry form modal
        this.entryModal = page.getByTestId('entry-modal');
        this.modalTitle = page.getByTestId('modal-title');
        this.entryForm = page.getByTestId('entry-form');
        this.competitorSelect = page.getByTestId('entry-competitor');
        this.matchTimeInput = page.getByTestId('entry-match-time');
        this.periodSelect = page.getByTestId('entry-period');
        this.matchClockInput = page.getByTestId('entry-match-clock');
        this.homeScoreInput = page.getByTestId('entry-home-score');
        this.awayScoreInput = page.getByTestId('entry-away-score');
        this.scoreFields = page.getByTestId('score-fields');
        this.posXInput = page.getByTestId('entry-pos-x');
        this.posYInput = page.getByTestId('entry-pos-y');
        this.submitEntry = page.getByTestId('entry-submit');
        this.cancelEntry = page.getByTestId('entry-cancel');
        this.entryError = page.getByTestId('entry-error');
        this.entrySuccess = page.getByTestId('entry-success');

        // Timeline
        this.timelineSection = page.getByTestId('timeline-section');
        this.timeline = page.getByTestId('timeline');
        this.timelineEmpty = page.getByTestId('timeline-empty');
    }

    async goto(eventId: number) {
        await this.page.goto(`/scout/event/${eventId}`);
    }

    /** Submit a quick entry (goal, card, etc.) */
    async submitQuickEntry(options: {
        type: 'goal' | 'yellow_card' | 'red_card' | 'corner' | 'free_kick' | 'offside' |
              'substitution' | 'shot_on' | 'shot_off' | 'throw_in' | 'penalty' | 'injury';
        competitor?: 'home' | 'away';
        minute?: number;
        period?: number;
        homeScore?: number;
        awayScore?: number;
        posX?: number;
        posY?: number;
    }) {
        // Click the appropriate button
        const btnMap: Record<string, Locator> = {
            goal: this.btnGoal, yellow_card: this.btnYellowCard, red_card: this.btnRedCard,
            corner: this.btnCorner, free_kick: this.btnFreeKick, offside: this.btnOffside,
            substitution: this.btnSubstitution, shot_on: this.btnShotOn, shot_off: this.btnShotOff,
            throw_in: this.btnThrowIn, penalty: this.btnPenalty, injury: this.btnInjury,
        };
        await btnMap[options.type].click();
        await expect(this.entryModal).toBeVisible();

        // Fill form
        if (options.competitor) {
            await this.competitorSelect.selectOption(options.competitor);
        }
        if (options.minute !== undefined) {
            await this.matchTimeInput.fill(String(options.minute));
        }
        if (options.period !== undefined) {
            await this.periodSelect.selectOption(String(options.period));
        }
        if (options.homeScore !== undefined) {
            await this.homeScoreInput.fill(String(options.homeScore));
        }
        if (options.awayScore !== undefined) {
            await this.awayScoreInput.fill(String(options.awayScore));
        }
        if (options.posX !== undefined) {
            await this.posXInput.fill(String(options.posX));
        }
        if (options.posY !== undefined) {
            await this.posYInput.fill(String(options.posY));
        }

        await this.submitEntry.click();
    }

    /** Change match status */
    async changeStatus(action: 'start' | 'halftime' | 'resume' | 'end' | 'close') {
        // Playwright auto-handles the confirm dialog
        this.page.once('dialog', dialog => dialog.accept());

        const btnMap: Record<string, Locator> = {
            start: this.btnStartMatch, halftime: this.btnHalftime,
            resume: this.btnResume, end: this.btnEndMatch, close: this.btnClose,
        };
        await btnMap[action].click();
    }

    /** Get all timeline entries */
    getTimelineEntries() {
        return this.page.getByTestId('timeline-entry');
    }

    /** Get the latest timeline entry */
    getLatestEntry() {
        return this.getTimelineEntries().first();
    }

    /** Wait for entry to appear in timeline (via polling) */
    async waitForTimelineEntry(entryType: string, timeout = 10_000) {
        await expect(
            this.page.getByTestId('entry-type').filter({ hasText: entryType })
        ).toBeVisible({ timeout });
    }

    /** Assert entry error message */
    async expectEntryError(message?: string) {
        await expect(this.entryError).toBeVisible();
        if (message) {
            await expect(this.entryError).toContainText(message);
        }
    }

    /** Assert entry success */
    async expectEntrySuccess() {
        await expect(this.entrySuccess).toBeVisible();
    }

    /** Get current score as [home, away] */
    async getScore(): Promise<[number, number]> {
        const home = parseInt(await this.homeScore.textContent() ?? '0');
        const away = parseInt(await this.awayScore.textContent() ?? '0');
        return [home, away];
    }
}
