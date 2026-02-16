import { test, expect } from './fixtures/scoutreport.fixture';

test.describe('Events Dashboard', () => {

  test.beforeEach(async ({ loginPage, dashboard }) => {
    await loginPage.goto();
    await loginPage.loginAs('operator');
    await dashboard.waitForEvents();
  });

  test('should display event cards after login', async ({ dashboard }) => {
    const cards = dashboard.eventCards();
    await expect(cards).toHaveCount(2); // Ascoli vs Torres + Torres vs Ascoli
  });

  test('should show correct event data on card', async ({ dashboard, page }) => {
    // First event card should have Ascoli vs Torres
    const firstCard = dashboard.eventCard(1);
    await expect(firstCard).toContainText('Ascoli');
    await expect(firstCard).toContainText('Torres');
    await expect(firstCard).toContainText('Serie C');
    await expect(firstCard).toContainText('NOT_STARTED');
  });

  test('should show venue and time on event card', async ({ dashboard }) => {
    const firstCard = dashboard.eventCard(1);
    await expect(firstCard).toContainText('Stadio Cino e Lillo Del Duca');
  });

  test('should navigate to event detail on card click', async ({ dashboard, eventDetail }) => {
    await dashboard.openEvent(1);
    await expect(eventDetail.homeTeam()).toHaveText('Ascoli');
    await expect(eventDetail.awayTeam()).toHaveText('Torres');
  });

  test('should navigate back to dashboard from event detail', async ({ dashboard, eventDetail }) => {
    await dashboard.openEvent(1);
    await eventDetail.backBtn().click();
    await dashboard.waitForEvents();
    await expect(dashboard.eventCards()).toHaveCount(2);
  });

  test('should refresh events on refresh button click', async ({ dashboard }) => {
    await dashboard.refreshBtn().click();
    await dashboard.waitForEvents();
    await expect(dashboard.eventCards().first()).toBeVisible();
  });
});
