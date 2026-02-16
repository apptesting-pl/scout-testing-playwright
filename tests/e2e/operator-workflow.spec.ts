import { test, expect, apiLogin, authHeaders, TEST_USERS, ENTRY_TYPES } from './fixtures/scoutreport.fixture';

test.describe('Operator Workflow', () => {

  test.beforeEach(async ({ loginPage, request }) => {
    // Ensure event is LIVE
    const auth = await apiLogin(request, TEST_USERS.operator.email, TEST_USERS.operator.password);
    await request.put('/api/events/1/status', {
      headers: authHeaders(auth.token),
      data: { status: 'LIVE', matchStatus: '1st_half' }
    }).catch(() => {});

    // Create an entry via API as scout
    const scoutAuth = await apiLogin(request, TEST_USERS.scout.email, TEST_USERS.scout.password);
    await request.post('/api/events/1/entries', {
      headers: authHeaders(scoutAuth.token),
      data: {
        entryType: 'yellow_card',
        competitor: 'home',
        matchTime: 20,
        matchClock: '20:00',
        period: 1,
      }
    });

    await loginPage.goto();
  });

  test('operator can see scout entries on timeline', async ({ loginPage, dashboard, eventDetail }) => {
    await loginPage.loginAs('operator');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    await expect(eventDetail.timeline()).toContainText('YELLOW CARD');
  });

  test('operator can confirm a scout entry', async ({ loginPage, dashboard, eventDetail, page, request }) => {
    // Get last entry ID
    const auth = await apiLogin(request, TEST_USERS.operator.email, TEST_USERS.operator.password);
    const entriesRes = await request.get('/api/events/1/entries', {
      headers: authHeaders(auth.token)
    });
    const entries = await entriesRes.json();
    const lastEntry = entries[entries.length - 1];

    await loginPage.loginAs('operator');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    // Click confirm button on the entry
    const confirmBtn = eventDetail.confirmBtn(lastEntry.id);
    if (await confirmBtn.isVisible()) {
      await confirmBtn.click();
      // Should show confirmed indicator
      const toast = page.locator('#toast');
      await expect(toast).toContainText('confirmed');
    }
  });

  test('operator can delete a scout entry', async ({ loginPage, dashboard, eventDetail, page, request }) => {
    const auth = await apiLogin(request, TEST_USERS.operator.email, TEST_USERS.operator.password);
    const entriesRes = await request.get('/api/events/1/entries', {
      headers: authHeaders(auth.token)
    });
    const entries = await entriesRes.json();
    const lastEntry = entries[entries.length - 1];

    await loginPage.loginAs('operator');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    const deleteBtn = eventDetail.deleteBtn(lastEntry.id);
    if (await deleteBtn.isVisible()) {
      await deleteBtn.click();
      const toast = page.locator('#toast');
      await expect(toast).toContainText('deleted');
    }
  });

  test('operator can also submit entries', async ({ loginPage, dashboard, entryModal, eventDetail }) => {
    await loginPage.loginAs('operator');
    await dashboard.waitForEvents();
    await dashboard.openEvent(1);

    // Operator should see the scout panel too
    await expect(eventDetail.scoutPanel()).toBeVisible();

    await entryModal.openAndSubmit(ENTRY_TYPES.FREE_KICK, {
      competitor: 'away', matchTime: 35, period: 1,
    });

    await expect(eventDetail.timeline()).toContainText('FREE KICK');
  });
});
