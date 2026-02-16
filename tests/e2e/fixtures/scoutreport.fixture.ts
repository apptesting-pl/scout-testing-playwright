import { test as base, expect, Page, APIRequestContext } from '@playwright/test';

// ========== API HELPERS ==========

export interface AuthToken {
  token: string;
  email: string;
  fullName: string;
  role: string;
  id: number;
}

export async function apiLogin(request: APIRequestContext, email: string, password: string): Promise<AuthToken> {
  const res = await request.post('/api/auth/login', {
    data: { email, password }
  });
  expect(res.ok()).toBeTruthy();
  return res.json();
}

export function authHeaders(token: string) {
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
}

// ========== TEST DATA ==========

export const TEST_USERS = {
  scout: { email: 'scout1@scoutreport.com', password: 'password123', role: 'SCOUT' },
  scout2: { email: 'scout2@scoutreport.com', password: 'password123', role: 'SCOUT' },
  operator: { email: 'operator1@scoutreport.com', password: 'password123', role: 'OPERATOR' },
  admin: { email: 'admin@scoutreport.com', password: 'password123', role: 'ADMIN' },
};

export const ENTRY_TYPES = {
  GOAL: 'score_change',
  YELLOW_CARD: 'yellow_card',
  RED_CARD: 'red_card',
  SUBSTITUTION: 'substitution',
  CORNER: 'corner_kick',
  FREE_KICK: 'free_kick',
  OFFSIDE: 'offside',
  SHOT_ON: 'shot_on_target',
  SHOT_OFF: 'shot_off_target',
  THROW_IN: 'throw_in',
  GOAL_KICK: 'goal_kick',
  INJURY: 'injury',
  MATCH_START: 'match_started',
  MATCH_END: 'match_ended',
  PERIOD_START: 'period_start',
};

// ========== PAGE OBJECT MODEL ==========

export class LoginPage {
  constructor(private page: Page) {}

  readonly emailInput = () => this.page.locator('#loginEmail');
  readonly passwordInput = () => this.page.locator('#loginPassword');
  readonly loginBtn = () => this.page.locator('#loginBtn');
  readonly errorMsg = () => this.page.locator('#loginError');

  async goto() {
    await this.page.goto('/frontend/public/index.html');
  }

  async login(email: string, password: string) {
    await this.emailInput().fill(email);
    await this.passwordInput().fill(password);
    await this.loginBtn().click();
  }

  async loginAs(role: keyof typeof TEST_USERS) {
    const user = TEST_USERS[role];
    await this.login(user.email, user.password);
  }
}

export class DashboardPage {
  constructor(private page: Page) {}

  readonly userNameDisplay = () => this.page.locator('#navUserName');
  readonly roleDisplay = () => this.page.locator('#navUserRole');
  readonly eventsGrid = () => this.page.locator('#eventsGrid');
  readonly eventCards = () => this.page.locator('.event-card');
  readonly filterLiveBtn = () => this.page.locator('[data-testid="filter-live"]');
  readonly refreshBtn = () => this.page.locator('button:has-text("Refresh")');

  async waitForEvents() {
    await this.eventsGrid().waitFor({ state: 'visible' });
    // Wait for at least one card or "no events" message
    await this.page.waitForFunction(() => {
      const grid = document.getElementById('eventsGrid');
      return grid && grid.children.length > 0;
    });
  }

  eventCard(eventId: number) {
    return this.page.locator(`[data-testid="event-card-${eventId}"]`);
  }

  async openEvent(eventId: number) {
    await this.eventCard(eventId).click();
  }
}

export class EventDetailPage {
  constructor(private page: Page) {}

  readonly backBtn = () => this.page.locator('[data-testid="back-btn"]');
  readonly homeTeam = () => this.page.locator('#detailHomeTeam');
  readonly awayTeam = () => this.page.locator('#detailAwayTeam');
  readonly score = () => this.page.locator('#detailScore');
  readonly status = () => this.page.locator('#detailStatus');
  readonly clock = () => this.page.locator('#detailClock');
  readonly timeline = () => this.page.locator('#timeline');
  readonly statusSelect = () => this.page.locator('#statusSelect');
  readonly changeStatusBtn = () => this.page.locator('[data-testid="change-status-btn"]');
  readonly scoutPanel = () => this.page.locator('#scoutPanel');

  timelineEntry(entryId: number) {
    return this.page.locator(`[data-testid="timeline-entry-${entryId}"]`);
  }

  confirmBtn(entryId: number) {
    return this.page.locator(`[data-testid="confirm-entry-${entryId}"]`);
  }

  deleteBtn(entryId: number) {
    return this.page.locator(`[data-testid="delete-entry-${entryId}"]`);
  }

  async changeStatus(status: string) {
    await this.statusSelect().selectOption(status);
    await this.changeStatusBtn().click();
  }
}

export class EntryModal {
  constructor(private page: Page) {}

  readonly modal = () => this.page.locator('#entryModal');
  readonly competitorSelect = () => this.page.locator('#entryCompetitor');
  readonly matchTimeInput = () => this.page.locator('#entryMatchTime');
  readonly matchClockInput = () => this.page.locator('#entryMatchClock');
  readonly periodSelect = () => this.page.locator('#entryPeriod');
  readonly homeScoreInput = () => this.page.locator('#entryHomeScore');
  readonly awayScoreInput = () => this.page.locator('#entryAwayScore');
  readonly submitBtn = () => this.page.locator('[data-testid="submit-entry-btn"]');
  readonly cancelBtn = () => this.page.locator('button:has-text("Cancel")');

  entryButton(type: string) {
    const labels: Record<string, string> = {
      score_change: 'Goal', yellow_card: 'Yellow Card', red_card: 'Red Card',
      substitution: 'Substitution', corner_kick: 'Corner Kick', free_kick: 'Free Kick',
      offside: 'Offside', shot_on_target: 'Shot on Target', shot_off_target: 'Shot Off Target',
      throw_in: 'Throw In', goal_kick: 'Goal Kick', injury: 'Injury',
      period_start: 'Period Start', match_started: 'Match Start', match_ended: 'Match End'
    };
    return this.page.locator(`.entry-btn:has-text("${labels[type]}")`);
  }

  async openAndSubmit(type: string, data: {
    competitor?: 'home' | 'away';
    matchTime?: number;
    matchClock?: string;
    period?: number;
    homeScore?: number;
    awayScore?: number;
  } = {}) {
    await this.entryButton(type).click();
    await this.modal().waitFor({ state: 'visible' });

    if (data.competitor) await this.competitorSelect().selectOption(data.competitor);
    if (data.matchTime != null) await this.matchTimeInput().fill(String(data.matchTime));
    if (data.matchClock) await this.matchClockInput().fill(data.matchClock);
    if (data.period) await this.periodSelect().selectOption(String(data.period));
    if (data.homeScore != null) await this.homeScoreInput().fill(String(data.homeScore));
    if (data.awayScore != null) await this.awayScoreInput().fill(String(data.awayScore));

    await this.submitBtn().click();
    // Wait for modal to close
    await this.modal().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
  }
}

// ========== EXTENDED TEST FIXTURE ==========

type ScoutReportFixtures = {
  loginPage: LoginPage;
  dashboard: DashboardPage;
  eventDetail: EventDetailPage;
  entryModal: EntryModal;
};

export const test = base.extend<ScoutReportFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboard: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  eventDetail: async ({ page }, use) => {
    await use(new EventDetailPage(page));
  },
  entryModal: async ({ page }, use) => {
    await use(new EntryModal(page));
  },
});

export { expect };
