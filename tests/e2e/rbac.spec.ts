import { test, expect, apiLogin, authHeaders, TEST_USERS } from './fixtures/scoutreport.fixture';

test.describe('Role-Based Access Control (RBAC)', () => {

  let scoutAuth: any;
  let operatorAuth: any;
  let adminAuth: any;

  test.beforeAll(async ({ request }) => {
    scoutAuth = await apiLogin(request, TEST_USERS.scout.email, TEST_USERS.scout.password);
    operatorAuth = await apiLogin(request, TEST_USERS.operator.email, TEST_USERS.operator.password);
    adminAuth = await apiLogin(request, TEST_USERS.admin.email, TEST_USERS.admin.password);
  });

  test.describe('Scout role restrictions', () => {
    test('scout CAN view events', async ({ request }) => {
      const res = await request.get('/api/events', { headers: authHeaders(scoutAuth.token) });
      expect(res.status()).toBe(200);
    });

    test('scout CAN create entries on live events', async ({ request }) => {
      // Ensure event is live first
      await request.put('/api/events/1/status', {
        headers: authHeaders(operatorAuth.token),
        data: { status: 'LIVE', matchStatus: '1st_half' }
      }).catch(() => {});

      const res = await request.post('/api/events/1/entries', {
        headers: authHeaders(scoutAuth.token),
        data: { entryType: 'throw_in', competitor: 'home', matchTime: 33, period: 1 }
      });
      expect(res.status()).toBe(201);
    });

    test('scout CANNOT create events', async ({ request }) => {
      const res = await request.post('/api/events', {
        headers: authHeaders(scoutAuth.token),
        data: { sportId: 1, scheduledStart: '2026-04-01T15:00:00' }
      });
      expect(res.status()).toBe(403);
    });

    test('scout CANNOT change event status', async ({ request }) => {
      const res = await request.put('/api/events/1/status', {
        headers: authHeaders(scoutAuth.token),
        data: { status: 'ENDED' }
      });
      expect(res.status()).toBe(403);
    });

    test('scout CANNOT confirm entries', async ({ request }) => {
      const res = await request.put('/api/entries/1/confirm', {
        headers: authHeaders(scoutAuth.token)
      });
      expect(res.status()).toBe(403);
    });

    test('scout CANNOT delete entries', async ({ request }) => {
      const res = await request.delete('/api/entries/1', {
        headers: authHeaders(scoutAuth.token)
      });
      expect(res.status()).toBe(403);
    });

    test('scout CANNOT access user management', async ({ request }) => {
      const res = await request.get('/api/users', { headers: authHeaders(scoutAuth.token) });
      expect(res.status()).toBe(403);
    });

    test('scout CANNOT access audit log', async ({ request }) => {
      const res = await request.get('/api/audit-log', { headers: authHeaders(scoutAuth.token) });
      expect(res.status()).toBe(403);
    });
  });

  test.describe('Operator role permissions', () => {
    test('operator CAN view events', async ({ request }) => {
      const res = await request.get('/api/events', { headers: authHeaders(operatorAuth.token) });
      expect(res.status()).toBe(200);
    });

    test('operator CAN change event status', async ({ request }) => {
      // This may succeed or fail depending on state, just check it's not 403
      const res = await request.put('/api/events/1/status', {
        headers: authHeaders(operatorAuth.token),
        data: { status: 'LIVE', matchStatus: '1st_half' }
      });
      expect(res.status()).not.toBe(403);
    });

    test('operator CAN confirm entries', async ({ request }) => {
      // Create an entry first
      const createRes = await request.post('/api/events/1/entries', {
        headers: authHeaders(scoutAuth.token),
        data: { entryType: 'goal_kick', competitor: 'away', matchTime: 88, period: 2 }
      });
      if (createRes.status() === 201) {
        const entry = await createRes.json();
        const res = await request.put(`/api/entries/${entry.id}/confirm`, {
          headers: authHeaders(operatorAuth.token)
        });
        expect(res.status()).toBe(200);
      }
    });

    test('operator CANNOT create events', async ({ request }) => {
      const res = await request.post('/api/events', {
        headers: authHeaders(operatorAuth.token),
        data: { sportId: 1, scheduledStart: '2026-04-01T15:00:00' }
      });
      expect(res.status()).toBe(403);
    });

    test('operator CANNOT manage users', async ({ request }) => {
      const res = await request.get('/api/users', { headers: authHeaders(operatorAuth.token) });
      expect(res.status()).toBe(403);
    });
  });

  test.describe('Admin role permissions', () => {
    test('admin CAN create events', async ({ request }) => {
      const res = await request.post('/api/events', {
        headers: authHeaders(adminAuth.token),
        data: {
          sportId: 1,
          name: 'Test Match',
          scheduledStart: '2026-05-01T15:00:00',
          venue: 'Test Stadium'
        }
      });
      expect(res.status()).toBe(201);
    });

    test('admin CAN manage users', async ({ request }) => {
      const res = await request.get('/api/users', { headers: authHeaders(adminAuth.token) });
      expect(res.status()).toBe(200);
    });

    test('admin CAN access audit log', async ({ request }) => {
      const res = await request.get('/api/audit-log', { headers: authHeaders(adminAuth.token) });
      expect(res.status()).toBe(200);
    });
  });
});
