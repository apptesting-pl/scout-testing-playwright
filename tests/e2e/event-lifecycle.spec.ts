import { test, expect, apiLogin, authHeaders, TEST_USERS } from './fixtures/scoutreport.fixture';

test.describe('Event Lifecycle & Status Transitions', () => {

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('operator can start a match (NOT_STARTED → LIVE)', async ({ loginPage, dashboard, eventDetail }) => {
    await loginPage.loginAs('operator');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    await eventDetail.changeStatus('LIVE');
    await expect(eventDetail.status()).toHaveText('LIVE');
  });

  test('operator can suspend a live match (LIVE → SUSPENDED)', async ({ loginPage, dashboard, eventDetail, request }) => {
    // Pre-condition: set event to LIVE via API
    const auth = await apiLogin(request, TEST_USERS.operator.email, TEST_USERS.operator.password);
    await request.put('/api/events/1/status', {
      headers: authHeaders(auth.token),
      data: { status: 'LIVE', matchStatus: '1st_half' }
    });

    await loginPage.loginAs('operator');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    await eventDetail.changeStatus('SUSPENDED');
    await expect(eventDetail.status()).toHaveText('SUSPENDED');
  });

  test('operator can end a match (LIVE → ENDED)', async ({ loginPage, dashboard, eventDetail, request }) => {
    const auth = await apiLogin(request, TEST_USERS.operator.email, TEST_USERS.operator.password);
    await request.put('/api/events/1/status', {
      headers: authHeaders(auth.token),
      data: { status: 'LIVE', matchStatus: '2nd_half' }
    });

    await loginPage.loginAs('operator');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    await eventDetail.changeStatus('ENDED');
    await expect(eventDetail.status()).toHaveText('ENDED');
  });

  test('invalid status transition shows error', async ({ loginPage, dashboard, eventDetail, page, request }) => {
    // Ensure event is NOT_STARTED
    const auth = await apiLogin(request, TEST_USERS.admin.email, TEST_USERS.admin.password);

    await loginPage.loginAs('operator');
    await dashboard.waitForEvents();
    await dashboard.openEvent(2); // Use second event which should be NOT_STARTED

    // Try to END a not-started match (invalid transition)
    await eventDetail.changeStatus('ENDED');
    // Should show toast error
    const toast = page.locator('#toast');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Invalid status transition');
  });

  test('scout cannot see status control panel', async ({ loginPage, dashboard, eventDetail, page }) => {
    await loginPage.loginAs('scout');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    // Status control should be hidden for scouts
    const statusControl = page.locator('#statusControl');
    await expect(statusControl).toBeHidden();
  });
});
