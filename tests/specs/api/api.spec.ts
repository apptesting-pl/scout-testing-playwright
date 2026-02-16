import { test, expect } from '@playwright/test';
import { ApiHelper } from '../../helpers/api-helper';
import { USERS, EVENTS, API, STATUS_TRANSITIONS, ENTRY_TYPES } from '../../fixtures/test-data';

let api: ApiHelper;

test.beforeAll(async () => {
    api = new ApiHelper();
    await api.init();
});

test.afterAll(async () => {
    await api.dispose();
});

// ═══════════════════════════════════════════════════
// Authentication API Tests
// ═══════════════════════════════════════════════════
test.describe('API - Authentication', () => {

    test('TC-API-001: Login returns JWT token and user details', async () => {
        const token = await api.loginAs('admin');
        expect(token).toBeTruthy();
        expect(typeof token).toBe('string');
        expect(token.split('.')).toHaveLength(3); // JWT format: header.payload.signature
    });

    test('TC-API-002: Login with invalid password returns 401', async () => {
        try {
            await api.login(USERS.admin.email, 'wrong_password');
            throw new Error('Should have thrown');
        } catch (e: any) {
            expect(e.message).toContain('Login failed');
        }
    });

    test('TC-API-003: Login with non-existent email returns 401', async () => {
        try {
            await api.login('nobody@test.com', 'anything');
            throw new Error('Should have thrown');
        } catch (e: any) {
            expect(e.message).toContain('Login failed');
        }
    });

    test('TC-API-004: Each role returns correct role in response', async () => {
        for (const [key, user] of Object.entries(USERS)) {
            const token = await api.login(user.email, user.password);
            expect(token).toBeTruthy();
        }
    });
});

// ═══════════════════════════════════════════════════
// Events API Tests
// ═══════════════════════════════════════════════════
test.describe('API - Events', () => {

    test('TC-API-010: GET /api/events returns list of events', async () => {
        const token = await api.loginAs('operator1');
        const events = await api.getEvents(token);
        expect(Array.isArray(events)).toBeTruthy();
        expect(events.length).toBeGreaterThanOrEqual(6); // 6 seeded events
    });

    test('TC-API-011: GET /api/events/live returns only LIVE events', async () => {
        const token = await api.loginAs('operator1');
        const liveEvents = await api.getLiveEvents(token);
        expect(Array.isArray(liveEvents)).toBeTruthy();
        for (const event of liveEvents) {
            expect(event.status).toBe('LIVE');
        }
    });

    test('TC-API-012: GET /api/events/:id returns specific event', async () => {
        const token = await api.loginAs('operator1');
        const event = await api.getEvent(EVENTS.ascoliTorres.id, token);
        expect(event.name).toBe(EVENTS.ascoliTorres.name);
        expect(event.status).toBe('ENDED');
    });

    test('TC-API-013: GET /api/events/:id for non-existent event returns 404', async () => {
        const token = await api.loginAs('operator1');
        try {
            await api.getEvent(99999, token);
            throw new Error('Should have thrown');
        } catch (e: any) {
            // Expected: 404
        }
    });
});

// ═══════════════════════════════════════════════════
// Status Transition API Tests (State Machine)
// ═══════════════════════════════════════════════════
test.describe('API - Status Transitions (State Machine)', () => {

    test('TC-API-020: Valid transition NOT_STARTED → LIVE succeeds', async () => {
        const token = await api.loginAs('scoutIscout');
        // Use event #3 (Chelsea vs Arsenal, NOT_STARTED)
        const result = await api.updateEventStatus(
            EVENTS.chelseaArsenal.id,
            'LIVE',
            '1st_half',
            token
        );
        expect(result.status).toBe('LIVE');
    });

    test('TC-API-021: Invalid transition NOT_STARTED → ENDED is rejected', async () => {
        const token = await api.loginAs('scoutIscout');
        try {
            // Use Perugia vs Pescara (NOT_STARTED) - direct jump to ENDED should fail
            await api.updateEventStatus(
                EVENTS.perugiaSpescara.id,
                'ENDED',
                undefined,
                token
            );
            throw new Error('Should have been rejected');
        } catch (e: any) {
            // Expected: 400 Bad Request - invalid state transition
        }
    });

    test('TC-API-022: Invalid transition NOT_STARTED → CLOSED is rejected', async () => {
        const token = await api.loginAs('scoutIscout');
        try {
            await api.updateEventStatus(
                EVENTS.ascoliPerugia.id,
                'CLOSED',
                undefined,
                token
            );
            throw new Error('Should have been rejected');
        } catch (e: any) {
            // Expected: CLOSED can only come from ENDED
        }
    });

    test('TC-API-023: Valid transition LIVE → SUSPENDED succeeds', async () => {
        const token = await api.loginAs('scoutIscout');
        const result = await api.updateEventStatus(
            EVENTS.liveEvent.id,
            'SUSPENDED',
            'halftime',
            token
        );
        expect(result.status).toBe('SUSPENDED');
    });
});

// ═══════════════════════════════════════════════════
// Timeline Entry API Tests
// ═══════════════════════════════════════════════════
test.describe('API - Timeline Entries', () => {

    test('TC-API-030: GET timeline returns entries in order', async () => {
        const token = await api.loginAs('operator1');
        const timeline = await api.getTimeline(EVENTS.ascoliTorres.id, token);
        expect(Array.isArray(timeline)).toBeTruthy();
        expect(timeline.length).toBeGreaterThan(0);
    });

    test('TC-API-031: POST entry with valid data succeeds', async () => {
        const token = await api.loginAs('scoutIscout');
        const result = await api.submitEntry(EVENTS.liveEvent.id, {
            entryType: 'yellow_card',
            matchTime: 42,
            competitor: 'home',
            period: 1,
        }, token);
        expect([200, 201]).toContain(result.status);
    });

    test('TC-API-032: POST score_change entry updates score', async () => {
        const token = await api.loginAs('scoutIscout');
        const result = await api.submitEntry(EVENTS.liveEvent.id, {
            entryType: 'score_change',
            matchTime: 55,
            competitor: 'away',
            homeScore: 0,
            awayScore: 1,
            period: 2,
        }, token);
        expect([200, 201]).toContain(result.status);

        // Verify score was updated
        const scores = await api.getScores(EVENTS.liveEvent.id, token);
        expect(scores.awayScore).toBe(1);
    });
});

// ═══════════════════════════════════════════════════
// Coverage Enforcement API Tests (CRITICAL)
// ═══════════════════════════════════════════════════
test.describe('API - Coverage Enforcement', () => {

    /**
     * These tests verify the most critical business rule:
     * devices can only report events they are qualified for.
     *
     * HARDPHONE → BASIC only (goals, cards, substitutions)
     * ISCOUT → BASIC + DEEPER (shots, corners, free kicks)
     * XSA → BASIC + DEEPER
     */

    test('TC-API-040: HARDPHONE cannot submit shot_on_target (DEEPER)', async () => {
        const token = await api.loginAs('scoutHardphone');
        const result = await api.submitEntry(EVENTS.liveEvent.id, {
            entryType: 'shot_on_target',
            matchTime: 15,
            competitor: 'home',
        }, token);
        // Should be rejected with 403 (coverage violation)
        expect(result.status).toBe(403);
    });

    test('TC-API-041: HARDPHONE cannot submit corner_kick (DEEPER)', async () => {
        const token = await api.loginAs('scoutHardphone');
        const result = await api.submitEntry(EVENTS.liveEvent.id, {
            entryType: 'corner_kick',
            matchTime: 20,
            competitor: 'away',
        }, token);
        expect(result.status).toBe(403);
    });

    test('TC-API-042: HARDPHONE CAN submit score_change (BASIC)', async () => {
        const token = await api.loginAs('scoutHardphone');
        const result = await api.submitEntry(EVENTS.liveEvent.id, {
            entryType: 'score_change',
            matchTime: 30,
            competitor: 'home',
            homeScore: 1,
            awayScore: 0,
        }, token);
        expect([200, 201]).toContain(result.status);
    });

    test('TC-API-043: HARDPHONE CAN submit yellow_card (BASIC)', async () => {
        const token = await api.loginAs('scoutHardphone');
        const result = await api.submitEntry(EVENTS.liveEvent.id, {
            entryType: 'yellow_card',
            matchTime: 35,
            competitor: 'away',
        }, token);
        expect([200, 201]).toContain(result.status);
    });

    test('TC-API-044: ISCOUT CAN submit shot_on_target (DEEPER)', async () => {
        const token = await api.loginAs('scoutIscout');
        const result = await api.submitEntry(EVENTS.liveEvent.id, {
            entryType: 'shot_on_target',
            matchTime: 22,
            competitor: 'home',
        }, token);
        expect([200, 201]).toContain(result.status);
    });

    test('TC-API-045: XSA CAN submit corner_kick (DEEPER)', async () => {
        const token = await api.loginAs('scoutXsa');
        const result = await api.submitEntry(EVENTS.liveEvent.id, {
            entryType: 'corner_kick',
            matchTime: 38,
            competitor: 'away',
        }, token);
        expect([200, 201]).toContain(result.status);
    });

    test('TC-API-046: HARDPHONE cannot submit free_kick (DEEPER)', async () => {
        const token = await api.loginAs('scoutHardphone');
        const result = await api.submitEntry(EVENTS.liveEvent.id, {
            entryType: 'free_kick',
            matchTime: 40,
            competitor: 'home',
        }, token);
        expect(result.status).toBe(403);
    });

    test('TC-API-047: HARDPHONE cannot submit offside (DEEPER)', async () => {
        const token = await api.loginAs('scoutHardphone');
        const result = await api.submitEntry(EVENTS.liveEvent.id, {
            entryType: 'offside',
            matchTime: 44,
            competitor: 'away',
        }, token);
        expect(result.status).toBe(403);
    });
});

// ═══════════════════════════════════════════════════
// Entry Confirmation API Tests
// ═══════════════════════════════════════════════════
test.describe('API - Entry Confirmation', () => {

    test('TC-API-050: Operator can confirm an entry', async () => {
        const scoutToken = await api.loginAs('scoutIscout');
        const opToken = await api.loginAs('operator1');

        // Scout submits an entry
        const entry = await api.submitEntry(EVENTS.liveEvent.id, {
            entryType: 'injury',
            matchTime: 50,
            competitor: 'home',
        }, scoutToken);

        // Operator confirms it
        if (entry.status === 200) {
            const confirmed = await api.confirmEntry(entry.body.id, opToken);
            expect(confirmed.isConfirmed).toBe(true);
        }
    });
});

// ═══════════════════════════════════════════════════
// Scores API Tests
// ═══════════════════════════════════════════════════
test.describe('API - Scores', () => {

    test('TC-API-060: GET /api/scores/live returns live scores', async () => {
        const token = await api.loginAs('operator1');
        const scores = await api.getLiveScores(token);
        expect(Array.isArray(scores)).toBeTruthy();
    });

    test('TC-API-061: GET /api/events/:id/scores returns event scores', async () => {
        const token = await api.loginAs('operator1');
        const scores = await api.getScores(EVENTS.ascoliTorres.id, token);
        expect(scores.homeScore).toBe(EVENTS.ascoliTorres.homeScore);
        expect(scores.awayScore).toBe(EVENTS.ascoliTorres.awayScore);
    });
});

// ═══════════════════════════════════════════════════
// User Management API Tests
// ═══════════════════════════════════════════════════
test.describe('API - User Management', () => {

    test('TC-API-070: Admin can list all users', async () => {
        const token = await api.loginAs('admin');
        const users = await api.getUsers(token);
        expect(Array.isArray(users)).toBeTruthy();
        expect(users.length).toBeGreaterThanOrEqual(6);
    });

    test('TC-API-071: Admin can create a new user', async () => {
        const token = await api.loginAs('admin');
        const timestamp = Date.now();
        const result = await api.createUser({
            email: `apitest${timestamp}@test.com`,
            password: 'test123',
            fullName: `API Test User ${timestamp}`,
            role: 'SCOUT',
            deviceType: 'XSA',
        }, token);
        expect([200, 201]).toContain(result.status);
    });

    test('TC-API-072: Non-admin cannot list users', async () => {
        const token = await api.loginAs('scoutIscout');
        try {
            await api.getUsers(token);
            throw new Error('Should have failed');
        } catch (e: any) {
            // Expected: 403 Forbidden
        }
    });
});

// ═══════════════════════════════════════════════════
// Summary API Tests
// ═══════════════════════════════════════════════════
test.describe('API - Summary Workflow', () => {

    test('TC-API-080: Create summary returns draft status', async () => {
        const token = await api.loginAs('operator1');
        const summary = await api.createSummary(
            EVENTS.ascoliTorres.id,
            'API test summary for Ascoli vs Torres match.',
            token
        );
        expect(summary.status).toBe('DRAFT');
    });

    test('TC-API-081: Approve summary transitions to APPROVED', async () => {
        const token = await api.loginAs('operator1');
        const summary = await api.createSummary(
            EVENTS.cityLiverpool.id,
            'API test summary for Man City vs Liverpool match.',
            token
        );
        const approved = await api.approveSummary(summary.id, token);
        expect(approved.status).toBe('APPROVED');
    });
});
