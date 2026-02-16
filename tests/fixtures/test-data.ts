/**
 * Test fixtures matching the seeded database (V2__seed_data.sql).
 * These constants mirror EXACTLY what's in the database.
 */

// ─── Test Accounts ──────────────────────────────
export const USERS = {
    admin: {
        email: 'admin@scoutreport.test',
        password: 'admin123',
        fullName: 'System Admin',
        role: 'ADMIN',
    },
    operator1: {
        email: 'operator1@scoutreport.test',
        password: 'oper123',
        fullName: 'Marco Rossi',
        role: 'OPERATOR',
    },
    operator2: {
        email: 'operator2@scoutreport.test',
        password: 'oper123',
        fullName: 'Sarah Johnson',
        role: 'OPERATOR',
    },
    scoutIscout: {
        email: 'scout1@scoutreport.test',
        password: 'scout123',
        fullName: 'Giovanni Bianchi',
        role: 'SCOUT',
        deviceType: 'ISCOUT', // Can report BASIC + DEEPER events
    },
    scoutXsa: {
        email: 'scout2@scoutreport.test',
        password: 'scout123',
        fullName: 'Hans Mueller',
        role: 'SCOUT',
        deviceType: 'XSA', // Can report DEEPER events
    },
    scoutHardphone: {
        email: 'scout3@scoutreport.test',
        password: 'scout123',
        fullName: 'John Smith',
        role: 'SCOUT',
        deviceType: 'HARDPHONE', // BASIC events only
    },
} as const;

// ─── Seeded Events ──────────────────────────────
export const EVENTS = {
    ascoliTorres: {
        id: 1,
        name: 'Ascoli vs Torres',
        status: 'ENDED',
        homeTeam: 'Ascoli',
        awayTeam: 'Torres',
        homeScore: 1,
        awayScore: 2,
        competition: 'Serie C',
        sport: 'Soccer',
    },
    cityLiverpool: {
        id: 2,
        name: 'Man City vs Liverpool',
        status: 'ENDED',
        homeTeam: 'Manchester City',
        awayTeam: 'Liverpool FC',
        homeScore: 2,
        awayScore: 1,
        competition: 'Premier League',
        sport: 'Soccer',
    },
    // NOT_STARTED events for today (IDs 3, 4, 5)
    chelseaArsenal: {
        id: 3,
        name: 'Arsenal FC vs Chelsea FC',
        status: 'NOT_STARTED',
        sport: 'Soccer',
    },
    perugiaSpescara: {
        id: 4,
        name: 'Perugia vs Pescara',
        status: 'NOT_STARTED',
        sport: 'Soccer',
    },
    ascoliPerugia: {
        id: 5,
        name: 'Ascoli vs Perugia',
        status: 'NOT_STARTED',
        sport: 'Soccer',
    },
    // LIVE event
    liveEvent: {
        id: 6,
        name: 'Pescara vs Torres',
        status: 'LIVE',
        sport: 'Soccer',
    },
} as const;

// ─── Event Entry Types ──────────────────────────
export const ENTRY_TYPES = {
    // BASIC coverage (all devices)
    basic: [
        'score_change',
        'yellow_card',
        'red_card',
        'yellow_red_card',
        'substitution',
        'period_start',
        'match_started',
        'break_start',
        'injury',
        'penalty_awarded',
        'penalty_missed',
    ],
    // DEEPER coverage (iScout + XSA only)
    deeper: [
        'shot_on_target',
        'shot_off_target',
        'corner_kick',
        'free_kick',
        'offside',
        'throw_in',
        'goal_kick',
    ],
} as const;

// ─── Match Status State Machine ─────────────────
export const STATUS_TRANSITIONS = {
    NOT_STARTED: ['LIVE', 'DELAYED', 'POSTPONED', 'CANCELLED'],
    LIVE: ['SUSPENDED', 'ENDED', 'INTERRUPTED', 'ABANDONED'],
    SUSPENDED: ['LIVE', 'CANCELLED'],
    ENDED: ['CLOSED'],
    // Terminal states:
    CLOSED: [],
    CANCELLED: [],
    POSTPONED: [],
    ABANDONED: [],
} as const;

// ─── API Endpoints ──────────────────────────────
export const API = {
    login: '/api/auth/login',
    me: '/api/auth/me',
    events: '/api/events',
    liveEvents: '/api/events/live',
    eventById: (id: number) => `/api/events/${id}`,
    eventStatus: (id: number) => `/api/events/${id}/status`,
    eventTimeline: (id: number) => `/api/events/${id}/timeline`,
    eventEntries: (id: number) => `/api/events/${id}/entries`,
    eventScores: (id: number) => `/api/events/${id}/scores`,
    liveScores: '/api/scores/live',
    entryConfirm: (id: number) => `/api/entries/${id}/confirm`,
    users: '/api/users',
    sports: '/api/sports',
    auditLog: '/api/audit-log',
    eventSummary: (id: number) => `/api/events/${id}/summary`,
    summaryApprove: (id: number) => `/api/summaries/${id}/approve`,
    summaryPublish: (id: number) => `/api/summaries/${id}/publish`,
} as const;
