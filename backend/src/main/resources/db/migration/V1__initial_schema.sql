-- ============================================
-- ScoutReport Database Schema
-- Based on SportRadar Soccer API v4 analysis
-- ============================================

-- 1. Users & Organization
CREATE TABLE users (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(255) NOT NULL,
    role            ENUM('SCOUT', 'OPERATOR', 'ADMIN') NOT NULL,
    device_type     ENUM('HARDPHONE', 'ISCOUT', 'XSA', 'HSCOUT') NULL,
    region          VARCHAR(100) NULL,
    supervisor_id   BIGINT NULL,
    phone           VARCHAR(50) NULL,
    preferred_lang  VARCHAR(5) DEFAULT 'en',
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supervisor_id) REFERENCES users(id)
);

-- 2. Sports
CREATE TABLE sports (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    sr_id           VARCHAR(50) UNIQUE,
    name            VARCHAR(100) NOT NULL,
    event_template  JSON NOT NULL
);

-- 3. Competitions
CREATE TABLE competitions (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    sr_id           VARCHAR(50) UNIQUE,
    sport_id        BIGINT NOT NULL,
    name            VARCHAR(255) NOT NULL,
    parent_id       BIGINT NULL,
    country         VARCHAR(100) NULL,
    country_code    VARCHAR(3) NULL,
    tier            TINYINT DEFAULT 5,
    gender          ENUM('men', 'women') DEFAULT 'men',
    FOREIGN KEY (sport_id) REFERENCES sports(id),
    FOREIGN KEY (parent_id) REFERENCES competitions(id)
);

-- 4. Seasons
CREATE TABLE seasons (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    sr_id           VARCHAR(50) UNIQUE,
    competition_id  BIGINT NOT NULL,
    name            VARCHAR(255) NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    year            VARCHAR(20),
    FOREIGN KEY (competition_id) REFERENCES competitions(id)
);

-- 5. Teams
CREATE TABLE teams (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    sr_id           VARCHAR(50) UNIQUE,
    name            VARCHAR(255) NOT NULL,
    abbreviation    VARCHAR(10),
    country         VARCHAR(100),
    country_code    VARCHAR(3),
    gender          ENUM('male', 'female') DEFAULT 'male'
);

-- 6. Players
CREATE TABLE players (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    sr_id           VARCHAR(50) UNIQUE,
    name            VARCHAR(255) NOT NULL,
    team_id         BIGINT NULL,
    FOREIGN KEY (team_id) REFERENCES teams(id)
);

-- 7. Events (Matches)
CREATE TABLE events (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    sr_id           VARCHAR(50) UNIQUE,
    sport_id        BIGINT NOT NULL,
    competition_id  BIGINT NULL,
    season_id       BIGINT NULL,
    name            VARCHAR(500),
    home_team_id    BIGINT NULL,
    away_team_id    BIGINT NULL,
    venue           VARCHAR(255) NULL,
    scheduled_start TIMESTAMP NOT NULL,
    actual_start    TIMESTAMP NULL,
    actual_end      TIMESTAMP NULL,

    -- Match state machine
    status          ENUM(
                        'NOT_STARTED', 'LIVE', 'SUSPENDED', 'ENDED',
                        'CLOSED', 'CANCELLED', 'DELAYED', 'INTERRUPTED',
                        'POSTPONED', 'ABANDONED'
                    ) DEFAULT 'NOT_STARTED',
    match_status    VARCHAR(50) DEFAULT 'not_started',

    -- Coverage configuration (from SR API)
    coverage_level          ENUM('BASIC', 'DEEPER', 'EXTENDED') DEFAULT 'BASIC',
    lineups                 BOOLEAN DEFAULT FALSE,
    basic_play_by_play      BOOLEAN DEFAULT TRUE,
    basic_player_stats      BOOLEAN DEFAULT TRUE,
    basic_team_stats        BOOLEAN DEFAULT TRUE,
    deeper_play_by_play     BOOLEAN DEFAULT FALSE,
    deeper_player_stats     BOOLEAN DEFAULT FALSE,
    deeper_team_stats       BOOLEAN DEFAULT FALSE,
    extended_player_stats   BOOLEAN DEFAULT FALSE,
    extended_team_stats     BOOLEAN DEFAULT FALSE,
    ballspotting            BOOLEAN DEFAULT FALSE,
    commentary              BOOLEAN DEFAULT FALSE,

    -- Assignment
    scout_id        BIGINT NULL,
    operator_id     BIGINT NULL,

    -- Metadata
    round_number    INT NULL,
    ground_neutral  BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (sport_id) REFERENCES sports(id),
    FOREIGN KEY (competition_id) REFERENCES competitions(id),
    FOREIGN KEY (season_id) REFERENCES seasons(id),
    FOREIGN KEY (home_team_id) REFERENCES teams(id),
    FOREIGN KEY (away_team_id) REFERENCES teams(id),
    FOREIGN KEY (scout_id) REFERENCES users(id),
    FOREIGN KEY (operator_id) REFERENCES users(id),

    INDEX idx_events_status (status),
    INDEX idx_events_scheduled (scheduled_start),
    INDEX idx_events_scout (scout_id)
);

-- 8. Event Entries (Timeline / Play-by-Play)
CREATE TABLE event_entries (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    sr_id           BIGINT NULL,
    event_id        BIGINT NOT NULL,
    scout_id        BIGINT NOT NULL,

    entry_type      VARCHAR(50) NOT NULL,

    -- Timing
    match_time      INT NULL,
    match_clock     VARCHAR(10) NULL,
    stoppage_time   INT NULL,
    stoppage_time_clock VARCHAR(10) NULL,

    -- Context
    competitor      ENUM('home', 'away') NULL,
    period          INT NULL,
    period_type     VARCHAR(30) DEFAULT 'regular_period',

    -- Position on field (0-100 coordinates)
    pos_x           INT NULL,
    pos_y           INT NULL,

    -- Score at this moment
    home_score      INT NULL,
    away_score      INT NULL,

    -- Players involved (JSON array)
    players         JSON NULL,

    -- Additional data
    outcome         VARCHAR(50) NULL,
    device_type     ENUM('HARDPHONE', 'ISCOUT', 'XSA', 'HSCOUT', 'EXTERNAL') NULL,
    is_confirmed    BOOLEAN DEFAULT FALSE,
    is_deleted      BOOLEAN DEFAULT FALSE,

    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (event_id) REFERENCES events(id),
    FOREIGN KEY (scout_id) REFERENCES users(id),

    INDEX idx_entries_event (event_id),
    INDEX idx_entries_event_type (event_id, entry_type),
    INDEX idx_entries_created (created_at)
);

-- 9. Event Scores (optimized for polling)
CREATE TABLE event_scores (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id        BIGINT NOT NULL UNIQUE,
    home_score      INT DEFAULT 0,
    away_score      INT DEFAULT 0,
    period_scores   JSON NULL,
    match_clock     VARCHAR(10) NULL,
    ball_possession_home INT NULL,
    ball_possession_away INT NULL,
    last_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id)
);

-- 10. Event Team Statistics
CREATE TABLE event_team_stats (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id        BIGINT NOT NULL,
    team_id         BIGINT NOT NULL,
    qualifier       ENUM('home', 'away') NOT NULL,
    corner_kicks    INT DEFAULT 0,
    fouls           INT DEFAULT 0,
    free_kicks      INT DEFAULT 0,
    goal_kicks      INT DEFAULT 0,
    offsides        INT DEFAULT 0,
    throw_ins       INT DEFAULT 0,
    shots_total     INT DEFAULT 0,
    shots_on_target INT DEFAULT 0,
    shots_off_target INT DEFAULT 0,
    shots_blocked   INT DEFAULT 0,
    shots_saved     INT DEFAULT 0,
    yellow_cards    INT DEFAULT 0,
    red_cards       INT DEFAULT 0,
    yellow_red_cards INT DEFAULT 0,
    substitutions   INT DEFAULT 0,
    injuries        INT DEFAULT 0,
    ball_possession INT NULL,
    cards_given     INT DEFAULT 0,
    last_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id),
    FOREIGN KEY (team_id) REFERENCES teams(id),
    UNIQUE KEY uk_event_team (event_id, team_id)
);

-- 11. Event Summaries (Editorial)
CREATE TABLE event_summaries (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id        BIGINT NOT NULL,
    operator_id     BIGINT NOT NULL,
    summary_text    TEXT,
    status          ENUM('DRAFT', 'APPROVED', 'PUBLISHED') DEFAULT 'DRAFT',
    approved_at     TIMESTAMP NULL,
    published_at    TIMESTAMP NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id),
    FOREIGN KEY (operator_id) REFERENCES users(id)
);

-- 12. Coverage Config (which event types per device/coverage)
CREATE TABLE coverage_config (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    sport_id        BIGINT NOT NULL,
    entry_type      VARCHAR(50) NOT NULL,
    device_type     ENUM('HARDPHONE', 'ISCOUT', 'XSA', 'HSCOUT', 'EXTERNAL') NOT NULL,
    coverage_level  ENUM('BASIC', 'DEEPER') NOT NULL,
    FOREIGN KEY (sport_id) REFERENCES sports(id),
    UNIQUE KEY uk_coverage (sport_id, entry_type, device_type)
);

-- 13. Audit Log
CREATE TABLE audit_log (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL,
    action          VARCHAR(50) NOT NULL,
    entity_type     VARCHAR(50) NOT NULL,
    entity_id       BIGINT NOT NULL,
    old_value       JSON NULL,
    new_value       JSON NULL,
    ip_address      VARCHAR(45) NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_created (created_at)
);
