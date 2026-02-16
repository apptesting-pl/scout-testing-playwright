# ScoutReport — Live Sports Scouting Platform

> **Purpose**: QA Engineer interview preparation.
> Demonstrates understanding of real-time data workflows critical to
> television broadcasters, bookmakers, and analytics firms
> together with the ability of effective tests writing.

## Architecture

```
┌───────────────┐    HTTP/JSON   ┌───────────────────┐    MySQL   ┌─────────┐
│  Laravel 12   │ ◄────────────► │  Spring Boot 3.2  │ ◄────────► │ MySQL 8 │
│  (Frontend)   │   localhost:   │   (Backend API)   │            │  :3306  │
│  :8000        │      8080      │   :8080           │            └─────────┘
└───────────────┘                └───────────────────┘
       ▲                                ▲
       │ Browser                        │ Playwright API tests
       │                                │
  ┌────┴────┐                    ┌──────┴────────┐
  │  Scout  │  (mobile browser)  │   Playwright  │
  │ Operator│  (desktop browser) │   E2E Tests   │
  │  Admin  │                    │  14 TS files  │
  └─────────┘                    └───────────────┘
```

## Quick Start

### 1. Database
```
docker-compose up -d   # MySQL 8.0 on port 3306
```

### 2. Backend (Spring Boot)
```
cd backend
mvn spring-boot:run    # API on http://localhost:8080
```
Flyway automatically creates 13 tables and seeds test data.

### 3. Frontend (Laravel)
```
cd frontend
composer install
cp .env.example .env
php artisan key:generate
php artisan serve       # UI on http://localhost:8000
```

### 4. Tests (Playwright)
```
cd tests
npm install
npx playwright install chromium
npm test                # Run all tests
npm run test:api        # API tests only (no browser)
npm run test:scout      # Scout mobile tests
npm run test:operator   # Operator desktop tests
npm run test:admin      # Admin desktop tests
npm run test:e2e        # Cross-role E2E flows
npm run report          # Open HTML test report
```

## Test Accounts

| Email | Password | Role | Device |
|-------|----------|------|--------|
| admin@scoutreport.test | admin123 | ADMIN | — |
| operator1@scoutreport.test | oper123 | OPERATOR | — |
| operator2@scoutreport.test | oper123 | OPERATOR | — |
| scout1@scoutreport.test | scout123 | SCOUT | ISCOUT |
| scout2@scoutreport.test | scout123 | SCOUT | XSA |
| scout3@scoutreport.test | scout123 | SCOUT | HARDPHONE |

## API Endpoints

### Authentication
- `POST /api/auth/login` — Login, returns JWT
- `GET  /api/auth/me` — Current user

### Events
- `GET  /api/events` — List events (filter: scout_id, status, date)
- `GET  /api/events/live` — Live events only
- `GET  /api/events/{id}` — Event detail
- `PUT  /api/events/{id}/status` — Change status (state machine)

### Timeline Entries
- `GET  /api/events/{id}/timeline` — Event timeline
- `POST /api/events/{id}/entries` — Submit entry (**coverage enforced**)
- `PUT  /api/entries/{id}/confirm` — Operator confirms entry

### Scores
- `GET  /api/events/{id}/scores` — Event scores (polling)
- `GET  /api/scores/live` — All live scores

### Admin
- `GET/POST /api/users` — User management (ADMIN only)
- `GET  /api/sports` — Sports list
- `GET  /api/audit-log` — Audit trail

### Summaries
- `POST /api/events/{id}/summary` — Create summary
- `PUT  /api/summaries/{id}/approve` — Approve summary

## Key Business Logic

### 1. Match Status State Machine
```
NOT_STARTED → LIVE → SUSPENDED → LIVE → ENDED → CLOSED
                 ↘ INTERRUPTED/ABANDONED
NOT_STARTED → DELAYED/POSTPONED/CANCELLED
```

### 2. Coverage Enforcement (Critical Revenue Feature)
| Device | BASIC Events | DEEPER Events |
|--------|:---:|:---:|
| HARDPHONE | Y | N |
| ISCOUT    | Y | Y |
| XSA       | Y | Y |
| EXTERNAL  | Y | Y |

BASIC: goals, cards, substitutions, injuries, penalties
DEEPER: shots on/off target, corners, free kicks, offsides, throw-ins

### 3. Auto-Score Update
When a `score_change` entry is submitted, the `event_scores` table auto-updates for fast polling.

### 4. Audit Trail
All status changes, confirmations, and deletions logged with user, timestamp, old/new values.

## Project Stats

| Component | Files | LOC | Description |
|-----------|------:|----:|-------------|
| **Backend (Java)** | 64 | 2,257 | Spring Boot 3.2, JWT, Flyway |
| **Frontend (PHP)** | 10 | 619   | Laravel 12 controllers/services |
| **Views (Blade)**  | 11 | 1,056 | Tailwind CSS, AJAX polling |
| **Tests (TS)**     | 14 | 2,530 | Playwright, Page Objects |
| **SQL**            | 2 | 516 | Flyway migrations + seed |
| **Total**          | **101+** | **~7,000** | |

## Test Coverage

### Test Projects (Playwright)
- **api** — Direct backend API tests (no browser needed)
- **auth** — Login/logout/RBAC (13 tests)
- **scout-mobile** — Mobile viewport scouting (20 tests)
- **operator-desktop** — Desktop monitoring (16 tests)
- **admin-desktop** — Admin management (12 tests)
- **e2e-cross-role** — Multi-user workflows (6 tests)

### Key Test Scenarios
1. Coverage enforcement: HARDPHONE → DEEPER event → 403
2. Match state machine: all valid/invalid transitions
3. Cross-role flow: Scout reports → Operator confirms
4. Score consistency: API vs UI
5. Security: SQL injection, XSS, RBAC
6. Summary workflow: DRAFT → APPROVED → PUBLISHED
