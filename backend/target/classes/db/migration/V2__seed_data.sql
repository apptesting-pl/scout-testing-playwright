-- ============================================
-- ScoutReport Seed Data
-- ============================================

-- Users (passwords are BCrypt hashed)
-- admin123 = $2b$10$HmrHyfhWvQ1MiuNc9BviO.iFfWzo8lfCGKCmDCHiOmnzQVVmnKC4.
-- oper123  = $2b$10$1kSPhY2A2CjbGTiKPMMnnuAPKXj0A.kwPEKdWeqll065gath4A6Bm
-- scout123 = $2b$10$AYiIAwyIxvuSr00g/hYSa.rLfbgtsBnSEStWAGfOdEtxT.ZyRocYG
INSERT INTO users (email, password_hash, full_name, role, device_type, region, is_active) VALUES
('admin@scoutreport.test',     '$2b$10$HmrHyfhWvQ1MiuNc9BviO.iFfWzo8lfCGKCmDCHiOmnzQVVmnKC4.', 'System Admin',     'ADMIN',    NULL,        NULL,              TRUE),
('operator1@scoutreport.test', '$2b$10$1kSPhY2A2CjbGTiKPMMnnuAPKXj0A.kwPEKdWeqll065gath4A6Bm', 'Marco Rossi',      'OPERATOR', NULL,        'Europe-South',    TRUE),
('operator2@scoutreport.test', '$2b$10$1kSPhY2A2CjbGTiKPMMnnuAPKXj0A.kwPEKdWeqll065gath4A6Bm', 'Sarah Johnson',    'OPERATOR', NULL,        'Europe-North',    TRUE),
('scout1@scoutreport.test',    '$2b$10$AYiIAwyIxvuSr00g/hYSa.rLfbgtsBnSEStWAGfOdEtxT.ZyRocYG', 'Giovanni Bianchi', 'SCOUT',    'ISCOUT',    'Italy-Central',   TRUE),
('scout2@scoutreport.test',    '$2b$10$AYiIAwyIxvuSr00g/hYSa.rLfbgtsBnSEStWAGfOdEtxT.ZyRocYG', 'Hans Mueller',     'SCOUT',    'XSA',       'Germany-South',   TRUE),
('scout3@scoutreport.test',    '$2b$10$AYiIAwyIxvuSr00g/hYSa.rLfbgtsBnSEStWAGfOdEtxT.ZyRocYG', 'John Smith',       'SCOUT',    'HARDPHONE', 'USA-East',        TRUE);

-- Set supervisor relationships (scouts report to operator1)
UPDATE users SET supervisor_id = 2 WHERE id IN (4, 5);
UPDATE users SET supervisor_id = 3 WHERE id = 6;

-- Sports with event templates
INSERT INTO sports (id, sr_id, name, event_template) VALUES
(1, 'sr:sport:1', 'Soccer', JSON_OBJECT(
    'event_types', JSON_ARRAY(
        'match_started', 'period_start', 'break_start', 'period_score',
        'score_change', 'possible_goal', 'penalty_awarded', 'penalty_missed',
        'yellow_card', 'red_card', 'yellow_red_card',
        'substitution', 'injury', 'injury_return', 'injury_time_shown',
        'shot_on_target', 'shot_off_target', 'shot_saved',
        'corner_kick', 'free_kick', 'goal_kick', 'throw_in', 'offside',
        'video_assistant_referee', 'video_assistant_referee_over'
    ),
    'periods', JSON_ARRAY('1st_half', 'halftime', '2nd_half', 'extra_1st_half', 'extra_2nd_half', 'penalties'),
    'has_coordinates', true,
    'has_possession', true
)),
(2, 'sr:sport:2', 'Basketball', JSON_OBJECT(
    'event_types', JSON_ARRAY(
        'match_started', 'period_start', 'break_start', 'period_score',
        'score_change', 'foul', 'free_throw', 'timeout',
        'substitution', 'turnover', 'steal', 'block',
        'three_pointer', 'two_pointer', 'rebound'
    ),
    'periods', JSON_ARRAY('Q1', 'Q2', 'Q3', 'Q4', 'OT'),
    'has_coordinates', false,
    'has_possession', true
)),
(3, 'sr:sport:5', 'Tennis', JSON_OBJECT(
    'event_types', JSON_ARRAY(
        'match_started', 'period_start', 'period_score',
        'point', 'ace', 'double_fault', 'break_point',
        'set_end', 'tiebreak_start'
    ),
    'periods', JSON_ARRAY('Set1', 'Set2', 'Set3', 'Set4', 'Set5'),
    'has_coordinates', false,
    'has_possession', false
));

-- Competitions
INSERT INTO competitions (id, sr_id, sport_id, name, country, country_code, tier, gender) VALUES
(1, 'sr:competition:17',    1, 'Premier League',            'England',       'ENG', 1, 'men'),
(2, 'sr:competition:580',   1, 'Serie C - Group B',         'Italy',         'ITA', 4, 'men'),
(3, 'sr:competition:20193', 1, 'NCAA Division I Soccer',    'United States', 'USA', 6, 'men');

-- Seasons
INSERT INTO seasons (id, sr_id, competition_id, name, start_date, end_date, year) VALUES
(1, 'sr:season:118689', 1, 'Premier League 25/26',     '2025-08-16', '2026-05-24', '25/26'),
(2, 'sr:season:119205', 2, 'Serie C Group B 25/26',    '2025-09-01', '2026-06-15', '25/26'),
(3, 'sr:season:118999', 3, 'NCAA DI Soccer 2025',      '2025-08-22', '2025-12-15', '2025');

-- Teams
INSERT INTO teams (id, sr_id, name, abbreviation, country, country_code) VALUES
(1,  'sr:competitor:17',   'Manchester City',     'MCI', 'England', 'ENG'),
(2,  'sr:competitor:44',   'Liverpool FC',        'LIV', 'England', 'ENG'),
(3,  'sr:competitor:2707', 'Ascoli',              'ASC', 'Italy',   'ITA'),
(4,  'sr:competitor:4981', 'Torres',              'TOR', 'Italy',   'ITA'),
(5,  'sr:competitor:35',   'Arsenal FC',          'ARS', 'England', 'ENG'),
(6,  'sr:competitor:37',   'Chelsea FC',          'CHE', 'England', 'ENG'),
(7,  'sr:competitor:2836', 'Perugia',             'PER', 'Italy',   'ITA'),
(8,  'sr:competitor:2710', 'Pescara',             'PES', 'Italy',   'ITA');

-- Players (sample - Ascoli & Torres from real SR data)
INSERT INTO players (id, sr_id, name, team_id) VALUES
(1,  'sr:player:2090539', 'Milanese, Tommaso',  3),
(2,  'sr:player:134137',  'Idda, Riccardo',     3),
(3,  'sr:player:936730',  'Gori, Gabriele',     3),
(4,  'sr:player:800243',  'Varone, Luca',        3),
(5,  'sr:player:2198710', 'Liviero, Luca',       3),
(6,  'sr:player:2184614', 'Scognamillo, Andrea', 4),
(7,  'sr:player:2081361', 'Fischnaller, Marco',  4),
(8,  'sr:player:2180052', 'Mastinu, Alberto',    4),
(9,  'sr:player:101',     'De Bruyne, Kevin',    1),
(10, 'sr:player:102',     'Salah, Mohamed',      2);

-- Events (matches)
-- Event 1: ENDED - Ascoli 1:2 Torres (real match from SR API)
INSERT INTO events (id, sr_id, sport_id, competition_id, season_id, name, home_team_id, away_team_id,
    venue, scheduled_start, actual_start, actual_end, status, match_status,
    coverage_level, lineups, basic_play_by_play, deeper_play_by_play, deeper_team_stats,
    scout_id, operator_id) VALUES
(1, 'sr:sport_event:62412518', 1, 2, 2, 'Ascoli vs Torres', 3, 4,
    'Stadio Cino e Lillo Del Duca', '2026-02-12 19:30:00', '2026-02-12 19:30:00', '2026-02-12 21:15:00',
    'ENDED', 'ended',
    'DEEPER', TRUE, TRUE, TRUE, TRUE,
    4, 2);

-- Event 2: ENDED - Man City 2:1 Liverpool
INSERT INTO events (id, sr_id, sport_id, competition_id, season_id, name, home_team_id, away_team_id,
    venue, scheduled_start, actual_start, actual_end, status, match_status,
    coverage_level, lineups, basic_play_by_play, deeper_play_by_play, deeper_team_stats,
    extended_player_stats, extended_team_stats, ballspotting, commentary,
    scout_id, operator_id) VALUES
(2, 'sr:sport_event:62400001', 1, 1, 1, 'Manchester City vs Liverpool FC', 1, 2,
    'Etihad Stadium', '2026-02-11 20:00:00', '2026-02-11 20:00:00', '2026-02-11 21:50:00',
    'ENDED', 'ended',
    'EXTENDED', TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE,
    5, 2);

-- Event 3: NOT_STARTED - Arsenal vs Chelsea (today)
INSERT INTO events (id, sr_id, sport_id, competition_id, season_id, name, home_team_id, away_team_id,
    venue, scheduled_start, status, match_status,
    coverage_level, lineups, basic_play_by_play, deeper_play_by_play, deeper_team_stats,
    extended_player_stats, extended_team_stats,
    scout_id, operator_id) VALUES
(3, 'sr:sport_event:62400010', 1, 1, 1, 'Arsenal FC vs Chelsea FC', 5, 6,
    'Emirates Stadium', CONCAT(CURDATE(), ' 15:00:00'), 'NOT_STARTED', 'not_started',
    'EXTENDED', TRUE, TRUE, TRUE, TRUE, TRUE, TRUE,
    4, 2);

-- Event 4: NOT_STARTED - Perugia vs Pescara (today)
INSERT INTO events (id, sr_id, sport_id, competition_id, season_id, name, home_team_id, away_team_id,
    venue, scheduled_start, status, match_status,
    coverage_level, basic_play_by_play, deeper_play_by_play,
    scout_id, operator_id) VALUES
(4, 'sr:sport_event:62412600', 1, 2, 2, 'Perugia vs Pescara', 7, 8,
    'Stadio Renato Curi', CONCAT(CURDATE(), ' 17:30:00'), 'NOT_STARTED', 'not_started',
    'DEEPER', TRUE, TRUE,
    5, 2);

-- Event 5: NOT_STARTED - Ascoli vs Perugia (tomorrow)
INSERT INTO events (id, sr_id, sport_id, competition_id, season_id, name, home_team_id, away_team_id,
    venue, scheduled_start, status, match_status,
    coverage_level, basic_play_by_play,
    scout_id, operator_id) VALUES
(5, 'sr:sport_event:62412700', 1, 2, 2, 'Ascoli vs Perugia', 3, 7,
    'Stadio Cino e Lillo Del Duca', CONCAT(DATE_ADD(CURDATE(), INTERVAL 1 DAY), ' 14:00:00'), 'NOT_STARTED', 'not_started',
    'BASIC', TRUE,
    6, 3);

-- Event 6: LIVE - Pescara vs Torres (simulated live match)
INSERT INTO events (id, sr_id, sport_id, competition_id, season_id, name, home_team_id, away_team_id,
    venue, scheduled_start, actual_start, status, match_status,
    coverage_level, basic_play_by_play, deeper_play_by_play, deeper_team_stats,
    scout_id, operator_id) VALUES
(6, 'sr:sport_event:62412800', 1, 2, 2, 'Pescara vs Torres', 8, 4,
    'Stadio Adriatico-Giovanni Cornacchia', CONCAT(CURDATE(), ' 12:00:00'), CONCAT(CURDATE(), ' 12:00:00'),
    'LIVE', '1st_half',
    'DEEPER', TRUE, TRUE, TRUE,
    4, 2);

-- Scores for ended/live events
INSERT INTO event_scores (event_id, home_score, away_score, period_scores, match_clock) VALUES
(1, 1, 2, '[{"home_score":1,"away_score":0,"type":"regular_period","number":1},{"home_score":0,"away_score":2,"type":"regular_period","number":2}]', '90:00'),
(2, 2, 1, '[{"home_score":1,"away_score":1,"type":"regular_period","number":1},{"home_score":1,"away_score":0,"type":"regular_period","number":2}]', '90:00'),
(6, 1, 0, '[{"home_score":1,"away_score":0,"type":"regular_period","number":1}]', '35:22');

-- Timeline entries for Event 1 (Ascoli 1:2 Torres - key events)
INSERT INTO event_entries (event_id, scout_id, entry_type, match_time, match_clock, competitor, period, period_type, home_score, away_score, players, pos_x, pos_y, device_type, is_confirmed) VALUES
(1, 4, 'match_started',  0,  '0:00',  NULL,   1, 'regular_period', NULL, NULL, NULL, NULL, NULL, 'ISCOUT', TRUE),
(1, 4, 'period_start',   0,  '0:00',  NULL,   1, 'regular_period', NULL, NULL, NULL, NULL, NULL, 'ISCOUT', TRUE),
(1, 4, 'corner_kick',    8,  '7:34',  'home', 1, 'regular_period', NULL, NULL, NULL, 100, 0,     'ISCOUT', TRUE),
(1, 4, 'shot_on_target', 12, '11:45', 'home', 1, 'regular_period', NULL, NULL, '[{"id":"sr:player:936730","name":"Gori, Gabriele","type":"shooter"}]', 82, 48, 'ISCOUT', TRUE),
(1, 4, 'score_change',   19, '18:16', 'home', 1, 'regular_period', 1, 0, '[{"id":"sr:player:2090539","name":"Milanese, Tommaso","type":"scorer"}]', 86, 52, 'ISCOUT', TRUE),
(1, 4, 'yellow_card',    27, '26:30', 'away', 1, 'regular_period', NULL, NULL, '[{"id":"sr:player:2184614","name":"Scognamillo, Andrea","type":"player"}]', 45, 60, 'ISCOUT', TRUE),
(1, 4, 'free_kick',      33, '32:10', 'home', 1, 'regular_period', NULL, NULL, NULL, 55, 35, 'ISCOUT', TRUE),
(1, 4, 'shot_off_target',37, '36:50', 'away', 1, 'regular_period', NULL, NULL, '[{"id":"sr:player:2081361","name":"Fischnaller, Marco","type":"shooter"}]', 22, 45, 'ISCOUT', TRUE),
(1, 4, 'injury_time_shown', 45, '45:00', NULL, 1, 'regular_period', NULL, NULL, NULL, NULL, NULL, 'ISCOUT', TRUE),
(1, 4, 'period_score',   45, '45:00', NULL,   1, 'regular_period', 1, 0, NULL, NULL, NULL, 'ISCOUT', TRUE),
(1, 4, 'break_start',    45, '45:00', NULL,   1, 'regular_period', NULL, NULL, NULL, NULL, NULL, 'ISCOUT', TRUE),
(1, 4, 'period_start',   45, '45:00', NULL,   2, 'regular_period', NULL, NULL, NULL, NULL, NULL, 'ISCOUT', TRUE),
(1, 4, 'substitution',   55, '54:20', 'home', 2, 'regular_period', NULL, NULL, '[{"id":"sr:player:800243","name":"Varone, Luca","type":"substituted_out"},{"id":"sr:player:2198710","name":"Liviero, Luca","type":"substituted_in"}]', NULL, NULL, 'ISCOUT', TRUE),
(1, 4, 'score_change',   62, '61:33', 'away', 2, 'regular_period', 1, 1, '[{"id":"sr:player:2081361","name":"Fischnaller, Marco","type":"scorer"}]', 18, 50, 'ISCOUT', TRUE),
(1, 4, 'corner_kick',    70, '69:15', 'away', 2, 'regular_period', NULL, NULL, NULL, 0, 100, 'ISCOUT', TRUE),
(1, 4, 'video_assistant_referee', 75, '74:30', NULL, 2, 'regular_period', NULL, NULL, NULL, NULL, NULL, 'ISCOUT', TRUE),
(1, 4, 'video_assistant_referee_over', 77, '76:45', NULL, 2, 'regular_period', NULL, NULL, NULL, NULL, NULL, 'ISCOUT', TRUE),
(1, 4, 'penalty_awarded', 78, '77:00', 'away', 2, 'regular_period', NULL, NULL, NULL, 88, 50, 'ISCOUT', TRUE),
(1, 4, 'score_change',   79, '78:15', 'away', 2, 'regular_period', 1, 2, '[{"id":"sr:player:2180052","name":"Mastinu, Alberto","type":"scorer"}]', 92, 50, 'ISCOUT', TRUE),
(1, 4, 'injury',         83, '82:40', 'home', 2, 'regular_period', NULL, NULL, '[{"id":"sr:player:134137","name":"Idda, Riccardo","type":"player"}]', 50, 30, 'ISCOUT', TRUE),
(1, 4, 'injury_return',  85, '84:20', 'home', 2, 'regular_period', NULL, NULL, '[{"id":"sr:player:134137","name":"Idda, Riccardo","type":"player"}]', NULL, NULL, 'ISCOUT', TRUE),
(1, 4, 'period_score',   90, '90:00', NULL,   2, 'regular_period', 1, 2, NULL, NULL, NULL, 'ISCOUT', TRUE);

-- Timeline for Event 6 (LIVE match - partial data)
INSERT INTO event_entries (event_id, scout_id, entry_type, match_time, match_clock, competitor, period, period_type, home_score, away_score, players, pos_x, pos_y, device_type, is_confirmed) VALUES
(6, 4, 'match_started',  0,  '0:00',  NULL,   1, 'regular_period', NULL, NULL, NULL, NULL, NULL, 'ISCOUT', TRUE),
(6, 4, 'period_start',   0,  '0:00',  NULL,   1, 'regular_period', NULL, NULL, NULL, NULL, NULL, 'ISCOUT', TRUE),
(6, 4, 'free_kick',      5,  '4:30',  'home', 1, 'regular_period', NULL, NULL, NULL, 60, 40, 'ISCOUT', TRUE),
(6, 4, 'shot_on_target', 12, '11:20', 'home', 1, 'regular_period', NULL, NULL, NULL, 85, 50, 'ISCOUT', TRUE),
(6, 4, 'corner_kick',    18, '17:45', 'away', 1, 'regular_period', NULL, NULL, NULL, 100, 0,  'ISCOUT', TRUE),
(6, 4, 'yellow_card',    22, '21:30', 'away', 1, 'regular_period', NULL, NULL, '[{"id":"sr:player:2184614","name":"Scognamillo, Andrea","type":"player"}]', 40, 55, 'ISCOUT', TRUE),
(6, 4, 'score_change',   30, '29:15', 'home', 1, 'regular_period', 1, 0, NULL, 90, 48, 'ISCOUT', FALSE),
(6, 4, 'throw_in',       33, '32:50', 'home', 1, 'regular_period', NULL, NULL, NULL, 70, 0,  'ISCOUT', FALSE);

-- Team stats for ended events
INSERT INTO event_team_stats (event_id, team_id, qualifier, corner_kicks, fouls, free_kicks, goal_kicks, offsides, throw_ins, shots_total, shots_on_target, shots_off_target, shots_blocked, shots_saved, yellow_cards, red_cards, substitutions, ball_possession) VALUES
(1, 3, 'home', 8, 7, 8, 6, 0, 12, 19, 6, 5, 8, 3, 1, 0, 3, 71),
(1, 4, 'away', 3, 12, 14, 4, 2, 8, 8, 4, 2, 2, 5, 2, 0, 4, 29);

-- Team stats for live event
INSERT INTO event_team_stats (event_id, team_id, qualifier, corner_kicks, fouls, free_kicks, shots_total, shots_on_target, yellow_cards, ball_possession) VALUES
(6, 8, 'home', 2, 3, 4, 5, 2, 0, 55),
(6, 4, 'away', 1, 4, 3, 3, 1, 1, 45);

-- Coverage config for Soccer
-- BASIC events (available on ALL devices)
INSERT INTO coverage_config (sport_id, entry_type, device_type, coverage_level) VALUES
(1, 'match_started', 'HARDPHONE', 'BASIC'), (1, 'match_started', 'ISCOUT', 'BASIC'), (1, 'match_started', 'XSA', 'BASIC'), (1, 'match_started', 'HSCOUT', 'BASIC'),
(1, 'period_start', 'HARDPHONE', 'BASIC'), (1, 'period_start', 'ISCOUT', 'BASIC'), (1, 'period_start', 'XSA', 'BASIC'), (1, 'period_start', 'HSCOUT', 'BASIC'),
(1, 'break_start', 'HARDPHONE', 'BASIC'), (1, 'break_start', 'ISCOUT', 'BASIC'), (1, 'break_start', 'XSA', 'BASIC'), (1, 'break_start', 'HSCOUT', 'BASIC'),
(1, 'score_change', 'HARDPHONE', 'BASIC'), (1, 'score_change', 'ISCOUT', 'BASIC'), (1, 'score_change', 'XSA', 'BASIC'), (1, 'score_change', 'HSCOUT', 'BASIC'),
(1, 'yellow_card', 'HARDPHONE', 'BASIC'), (1, 'yellow_card', 'ISCOUT', 'BASIC'), (1, 'yellow_card', 'XSA', 'BASIC'), (1, 'yellow_card', 'HSCOUT', 'BASIC'),
(1, 'red_card', 'HARDPHONE', 'BASIC'), (1, 'red_card', 'ISCOUT', 'BASIC'), (1, 'red_card', 'XSA', 'BASIC'), (1, 'red_card', 'HSCOUT', 'BASIC'),
(1, 'substitution', 'HARDPHONE', 'BASIC'), (1, 'substitution', 'ISCOUT', 'BASIC'), (1, 'substitution', 'XSA', 'BASIC'), (1, 'substitution', 'HSCOUT', 'BASIC'),
(1, 'period_score', 'HARDPHONE', 'BASIC'), (1, 'period_score', 'ISCOUT', 'BASIC'), (1, 'period_score', 'XSA', 'BASIC'), (1, 'period_score', 'HSCOUT', 'BASIC'),
(1, 'penalty_awarded', 'HARDPHONE', 'BASIC'), (1, 'penalty_awarded', 'ISCOUT', 'BASIC'), (1, 'penalty_awarded', 'XSA', 'BASIC'), (1, 'penalty_awarded', 'HSCOUT', 'BASIC'),
(1, 'injury_time_shown', 'HARDPHONE', 'BASIC'), (1, 'injury_time_shown', 'ISCOUT', 'BASIC'), (1, 'injury_time_shown', 'XSA', 'BASIC'), (1, 'injury_time_shown', 'HSCOUT', 'BASIC');

-- DEEPER events (only ISCOUT, XSA, EXTERNAL)
INSERT INTO coverage_config (sport_id, entry_type, device_type, coverage_level) VALUES
(1, 'shot_on_target', 'ISCOUT', 'DEEPER'), (1, 'shot_on_target', 'XSA', 'DEEPER'), (1, 'shot_on_target', 'EXTERNAL', 'DEEPER'),
(1, 'shot_off_target', 'ISCOUT', 'DEEPER'), (1, 'shot_off_target', 'XSA', 'DEEPER'), (1, 'shot_off_target', 'EXTERNAL', 'DEEPER'),
(1, 'shot_saved', 'ISCOUT', 'DEEPER'), (1, 'shot_saved', 'XSA', 'DEEPER'), (1, 'shot_saved', 'EXTERNAL', 'DEEPER'),
(1, 'corner_kick', 'ISCOUT', 'DEEPER'), (1, 'corner_kick', 'XSA', 'DEEPER'), (1, 'corner_kick', 'EXTERNAL', 'DEEPER'),
(1, 'free_kick', 'ISCOUT', 'DEEPER'), (1, 'free_kick', 'XSA', 'DEEPER'), (1, 'free_kick', 'EXTERNAL', 'DEEPER'),
(1, 'goal_kick', 'ISCOUT', 'DEEPER'), (1, 'goal_kick', 'XSA', 'DEEPER'), (1, 'goal_kick', 'EXTERNAL', 'DEEPER'),
(1, 'throw_in', 'ISCOUT', 'DEEPER'), (1, 'throw_in', 'XSA', 'DEEPER'), (1, 'throw_in', 'EXTERNAL', 'DEEPER'),
(1, 'offside', 'ISCOUT', 'DEEPER'), (1, 'offside', 'XSA', 'DEEPER'), (1, 'offside', 'EXTERNAL', 'DEEPER'),
(1, 'injury', 'ISCOUT', 'DEEPER'), (1, 'injury', 'XSA', 'DEEPER'), (1, 'injury', 'EXTERNAL', 'DEEPER'),
(1, 'injury_return', 'ISCOUT', 'DEEPER'), (1, 'injury_return', 'XSA', 'DEEPER'), (1, 'injury_return', 'EXTERNAL', 'DEEPER'),
(1, 'video_assistant_referee', 'ISCOUT', 'DEEPER'), (1, 'video_assistant_referee', 'XSA', 'DEEPER'), (1, 'video_assistant_referee', 'EXTERNAL', 'DEEPER'),
(1, 'video_assistant_referee_over', 'ISCOUT', 'DEEPER'), (1, 'video_assistant_referee_over', 'XSA', 'DEEPER'), (1, 'video_assistant_referee_over', 'EXTERNAL', 'DEEPER'),
(1, 'possible_goal', 'ISCOUT', 'DEEPER'), (1, 'possible_goal', 'XSA', 'DEEPER'), (1, 'possible_goal', 'EXTERNAL', 'DEEPER'),
(1, 'penalty_missed', 'ISCOUT', 'DEEPER'), (1, 'penalty_missed', 'XSA', 'DEEPER'), (1, 'penalty_missed', 'EXTERNAL', 'DEEPER');

-- Summary for ended event
INSERT INTO event_summaries (event_id, operator_id, summary_text, status, approved_at, published_at) VALUES
(1, 2, 'Ascoli took an early lead through Milanese in the 19th minute but Torres fought back in the second half. Fischnaller equalized in the 62nd minute and Mastinu converted a penalty in the 79th to complete the comeback. Torres win 2-1 away.', 'PUBLISHED', '2026-02-12 21:30:00', '2026-02-12 21:35:00');
