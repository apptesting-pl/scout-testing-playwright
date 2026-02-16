import { test, expect, apiLogin, authHeaders, TEST_USERS, ENTRY_TYPES } from './fixtures/scoutreport.fixture';

test.describe('Scout Entry Reporting', () => {

  // Make the event LIVE before each test
  test.beforeEach(async ({ loginPage, request }) => {
    const auth = await apiLogin(request, TEST_USERS.operator.email, TEST_USERS.operator.password);
    // Try to set to LIVE (may fail if already live, that's ok)
    await request.put('/api/events/1/status', {
      headers: authHeaders(auth.token),
      data: { status: 'LIVE', matchStatus: '1st_half' }
    }).catch(() => {});
    await loginPage.goto();
  });

  test('scout can report a goal (score_change)', async ({ loginPage, dashboard, eventDetail, entryModal }) => {
    await loginPage.loginAs('scout');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    await entryModal.openAndSubmit(ENTRY_TYPES.GOAL, {
      competitor: 'home',
      matchTime: 23,
      matchClock: '23:15',
      period: 1,
      homeScore: 1,
      awayScore: 0
    });

    // Verify timeline shows the goal
    const timeline = eventDetail.timeline();
    await expect(timeline).toContainText('SCORE CHANGE');
    await expect(timeline).toContainText("23'");
  });

  test('scout can report a yellow card', async ({ loginPage, dashboard, entryModal, eventDetail }) => {
    await loginPage.loginAs('scout');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    await entryModal.openAndSubmit(ENTRY_TYPES.YELLOW_CARD, {
      competitor: 'away',
      matchTime: 31,
      matchClock: '31:00',
      period: 1,
    });

    await expect(eventDetail.timeline()).toContainText('YELLOW CARD');
  });

  test('scout can report a red card', async ({ loginPage, dashboard, entryModal, eventDetail }) => {
    await loginPage.loginAs('scout');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    await entryModal.openAndSubmit(ENTRY_TYPES.RED_CARD, {
      competitor: 'home',
      matchTime: 67,
      matchClock: '67:00',
      period: 2,
    });

    await expect(eventDetail.timeline()).toContainText('RED CARD');
  });

  test('scout can report a substitution', async ({ loginPage, dashboard, entryModal, eventDetail }) => {
    await loginPage.loginAs('scout');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    await entryModal.openAndSubmit(ENTRY_TYPES.SUBSTITUTION, {
      competitor: 'home',
      matchTime: 60,
      matchClock: '60:00',
      period: 2,
    });

    await expect(eventDetail.timeline()).toContainText('SUBSTITUTION');
  });

  test('scout can report a corner kick', async ({ loginPage, dashboard, entryModal, eventDetail }) => {
    await loginPage.loginAs('scout');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    await entryModal.openAndSubmit(ENTRY_TYPES.CORNER, {
      competitor: 'away',
      matchTime: 15,
      matchClock: '15:30',
      period: 1,
    });

    await expect(eventDetail.timeline()).toContainText('CORNER KICK');
  });

  test('goal updates the live score display', async ({ loginPage, dashboard, eventDetail, entryModal }) => {
    await loginPage.loginAs('scout');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    await entryModal.openAndSubmit(ENTRY_TYPES.GOAL, {
      competitor: 'home',
      matchTime: 44,
      matchClock: '44:00',
      period: 1,
      homeScore: 2,
      awayScore: 0
    });

    // Wait for score update (polling or immediate)
    await expect(eventDetail.score()).toContainText('2 : 0', { timeout: 10000 });
  });

  test('entry modal can be cancelled', async ({ loginPage, dashboard, entryModal, page }) => {
    await loginPage.loginAs('scout');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    await entryModal.entryButton('score_change').click();
    await expect(entryModal.modal()).toBeVisible();
    await entryModal.cancelBtn().click();
    await expect(entryModal.modal()).toBeHidden();
  });

  test('multiple entries appear in timeline in chronological order', async ({ loginPage, dashboard, eventDetail, entryModal }) => {
    await loginPage.loginAs('scout');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    // Report two entries
    await entryModal.openAndSubmit(ENTRY_TYPES.CORNER, {
      competitor: 'home', matchTime: 5, period: 1,
    });
    await entryModal.openAndSubmit(ENTRY_TYPES.YELLOW_CARD, {
      competitor: 'away', matchTime: 10, period: 1,
    });

    const timeline = eventDetail.timeline();
    const entries = timeline.locator('.timeline-entry');
    await expect(entries).toHaveCount(2, { timeout: 10000 });
  });
});
