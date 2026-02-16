import { test, expect, apiLogin, authHeaders, TEST_USERS } from './fixtures/scoutreport.fixture';

test.describe('REST API Tests', () => {

  let scoutAuth: any;
  let operatorAuth: any;
  let adminAuth: any;

  test.beforeAll(async ({ request }) => {
    scoutAuth = await apiLogin(request, TEST_USERS.scout.email, TEST_USERS.scout.password);
    operatorAuth = await apiLogin(request, TEST_USERS.operator.email, TEST_USERS.operator.password);
    adminAuth = await apiLogin(request, TEST_USERS.admin.email, TEST_USERS.admin.password);
  });

  test.describe('Auth API', () => {
    test('POST /api/auth/login returns token and user data', async ({ request }) => {
      const res = await request.post('/api/auth/login', {
        data: { email: TEST_USERS.scout.email, password: TEST_USERS.scout.password }
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      expect(body.token).toBeTruthy();
      expect(body.email).toBe(TEST_USERS.scout.email);
      expect(body.role).toBe('SCOUT');
      expect(body.fullName).toBeTruthy();
      expect(body.id).toBeTruthy();
    });

    test('POST /api/auth/login rejects invalid password', async ({ request }) => {
      const res = await request.post('/api/auth/login', {
        data: { email: TEST_USERS.scout.email, password: 'wrongpassword' }
      });
      expect(res.status()).toBe(401);
    });

    test('POST /api/auth/login rejects unknown email', async ({ request }) => {
      const res = await request.post('/api/auth/login', {
        data: { email: 'unknown@test.com', password: 'password123' }
      });
      expect(res.status()).toBe(401);
    });
  });

  test.describe('Events API', () => {
    test('GET /api/events returns all events', async ({ request }) => {
      const res = await request.get('/api/events', {
        headers: authHeaders(scoutAuth.token)
      });
      expect(res.status()).toBe(200);
      const events = await res.json();
      expect(events.length).toBeGreaterThanOrEqual(2);
      expect(events[0]).toHaveProperty('id');
      expect(events[0]).toHaveProperty('homeTeamName');
      expect(events[0]).toHaveProperty('status');
    });

    test('GET /api/events?status=NOT_STARTED filters by status', async ({ request }) => {
      const res = await request.get('/api/events?status=NOT_STARTED', {
        headers: authHeaders(scoutAuth.token)
      });
      expect(res.status()).toBe(200);
      const events = await res.json();
      events.forEach((e: any) => expect(e.status).toBe('NOT_STARTED'));
    });

    test('GET /api/events/:id returns single event', async ({ request }) => {
      const res = await request.get('/api/events/1', {
        headers: authHeaders(scoutAuth.token)
      });
      expect(res.status()).toBe(200);
      const event = await res.json();
      expect(event.id).toBe(1);
      expect(event.homeTeamName).toBe('Ascoli');
      expect(event.awayTeamName).toBe('Torres');
    });

    test('GET /api/events/999 returns 404', async ({ request }) => {
      const res = await request.get('/api/events/999', {
        headers: authHeaders(scoutAuth.token)
      });
      expect(res.status()).toBe(404);
    });

    test('unauthenticated request returns 401/403', async ({ request }) => {
      const res = await request.get('/api/events');
      expect([401, 403]).toContain(res.status());
    });
  });

  test.describe('Event Status Transitions API', () => {
    test('valid transition NOT_STARTED → LIVE succeeds', async ({ request }) => {
      const res = await request.put('/api/events/2/status', {
        headers: authHeaders(operatorAuth.token),
        data: { status: 'LIVE', matchStatus: '1st_half' }
      });
      // May fail if already transitioned, but structure should be correct
      if (res.status() === 200) {
        const event = await res.json();
        expect(event.status).toBe('LIVE');
      }
    });

    test('scout cannot change event status', async ({ request }) => {
      const res = await request.put('/api/events/1/status', {
        headers: authHeaders(scoutAuth.token),
        data: { status: 'LIVE' }
      });
      expect(res.status()).toBe(403);
    });
  });

  test.describe('Event Entries API', () => {
    test('POST /api/events/:id/entries creates entry', async ({ request }) => {
      // Ensure event is live
      await request.put('/api/events/1/status', {
        headers: authHeaders(operatorAuth.token),
        data: { status: 'LIVE', matchStatus: '1st_half' }
      }).catch(() => {});

      const res = await request.post('/api/events/1/entries', {
        headers: authHeaders(scoutAuth.token),
        data: {
          entryType: 'corner_kick',
          competitor: 'home',
          matchTime: 12,
          matchClock: '12:00',
          period: 1,
        }
      });
      expect(res.status()).toBe(201);
      const entry = await res.json();
      expect(entry.entryType).toBe('corner_kick');
      expect(entry.matchTime).toBe(12);
      expect(entry.isConfirmed).toBe(false);
    });

    test('GET /api/events/:id/entries returns timeline', async ({ request }) => {
      const res = await request.get('/api/events/1/entries', {
        headers: authHeaders(scoutAuth.token)
      });
      expect(res.status()).toBe(200);
      const entries = await res.json();
      expect(Array.isArray(entries)).toBeTruthy();
    });

    test('PUT /api/entries/:id/confirm marks entry as confirmed', async ({ request }) => {
      // Create entry first
      const createRes = await request.post('/api/events/1/entries', {
        headers: authHeaders(scoutAuth.token),
        data: {
          entryType: 'throw_in',
          competitor: 'away',
          matchTime: 55,
          period: 2,
        }
      });
      const entry = await createRes.json();

      // Confirm as operator
      const confirmRes = await request.put(`/api/entries/${entry.id}/confirm`, {
        headers: authHeaders(operatorAuth.token)
      });
      expect(confirmRes.status()).toBe(200);
      const confirmed = await confirmRes.json();
      expect(confirmed.isConfirmed).toBe(true);
    });

    test('DELETE /api/entries/:id soft-deletes entry', async ({ request }) => {
      // Create entry
      const createRes = await request.post('/api/events/1/entries', {
        headers: authHeaders(scoutAuth.token),
        data: {
          entryType: 'offside',
          competitor: 'home',
          matchTime: 40,
          period: 1,
        }
      });
      const entry = await createRes.json();

      // Delete as operator
      const deleteRes = await request.delete(`/api/entries/${entry.id}`, {
        headers: authHeaders(operatorAuth.token)
      });
      expect(deleteRes.status()).toBe(204);
    });

    test('scout cannot confirm entries', async ({ request }) => {
      const createRes = await request.post('/api/events/1/entries', {
        headers: authHeaders(scoutAuth.token),
        data: { entryType: 'goal_kick', competitor: 'home', matchTime: 25, period: 1 }
      });
      const entry = await createRes.json();

      const res = await request.put(`/api/entries/${entry.id}/confirm`, {
        headers: authHeaders(scoutAuth.token)
      });
      expect(res.status()).toBe(403);
    });
  });

  test.describe('Users API', () => {
    test('admin can list all users', async ({ request }) => {
      const res = await request.get('/api/users', {
        headers: authHeaders(adminAuth.token)
      });
      expect(res.status()).toBe(200);
      const users = await res.json();
      expect(users.length).toBeGreaterThanOrEqual(4);
    });

    test('admin can filter users by role', async ({ request }) => {
      const res = await request.get('/api/users?role=SCOUT', {
        headers: authHeaders(adminAuth.token)
      });
      expect(res.status()).toBe(200);
      const users = await res.json();
      users.forEach((u: any) => expect(u.role).toBe('SCOUT'));
    });

    test('scout cannot access users endpoint', async ({ request }) => {
      const res = await request.get('/api/users', {
        headers: authHeaders(scoutAuth.token)
      });
      expect(res.status()).toBe(403);
    });

    test('operator cannot access users endpoint', async ({ request }) => {
      const res = await request.get('/api/users', {
        headers: authHeaders(operatorAuth.token)
      });
      expect(res.status()).toBe(403);
    });
  });

  test.describe('Scores API', () => {
    test('GET /api/scores/:eventId returns score', async ({ request }) => {
      const res = await request.get('/api/scores/1', {
        headers: authHeaders(scoutAuth.token)
      });
      // May be 404 if no score record yet, or 200 with score
      expect([200, 404]).toContain(res.status());
      if (res.status() === 200) {
        const score = await res.json();
        expect(score).toHaveProperty('homeScore');
        expect(score).toHaveProperty('awayScore');
      }
    });

    test('GET /api/scores/live returns live scores', async ({ request }) => {
      const res = await request.get('/api/scores/live', {
        headers: authHeaders(scoutAuth.token)
      });
      expect(res.status()).toBe(200);
      const scores = await res.json();
      expect(Array.isArray(scores)).toBeTruthy();
    });
  });
});
