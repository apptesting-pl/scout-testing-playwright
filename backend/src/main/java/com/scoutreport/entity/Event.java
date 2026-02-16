package com.scoutreport.entity;

import com.scoutreport.entity.enums.CoverageLevel;
import com.scoutreport.entity.enums.EventStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "events")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "sr_id", unique = true)
    private String srId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sport_id", nullable = false)
    private Sport sport;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "competition_id")
    private Competition competition;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "season_id")
    private Season season;

    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "home_team_id")
    private Team homeTeam;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "away_team_id")
    private Team awayTeam;

    private String venue;

    @Column(name = "scheduled_start", nullable = false)
    private LocalDateTime scheduledStart;

    @Column(name = "actual_start")
    private LocalDateTime actualStart;

    @Column(name = "actual_end")
    private LocalDateTime actualEnd;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private EventStatus status = EventStatus.NOT_STARTED;

    @Column(name = "match_status")
    @Builder.Default
    private String matchStatus = "not_started";

    // Coverage configuration
    @Enumerated(EnumType.STRING)
    @Column(name = "coverage_level")
    @Builder.Default
    private CoverageLevel coverageLevel = CoverageLevel.BASIC;

    @Builder.Default
    private Boolean lineups = false;

    @Column(name = "basic_play_by_play")
    @Builder.Default
    private Boolean basicPlayByPlay = true;

    @Column(name = "basic_player_stats")
    @Builder.Default
    private Boolean basicPlayerStats = true;

    @Column(name = "basic_team_stats")
    @Builder.Default
    private Boolean basicTeamStats = true;

    @Column(name = "deeper_play_by_play")
    @Builder.Default
    private Boolean deeperPlayByPlay = false;

    @Column(name = "deeper_player_stats")
    @Builder.Default
    private Boolean deeperPlayerStats = false;

    @Column(name = "deeper_team_stats")
    @Builder.Default
    private Boolean deeperTeamStats = false;

    @Column(name = "extended_player_stats")
    @Builder.Default
    private Boolean extendedPlayerStats = false;

    @Column(name = "extended_team_stats")
    @Builder.Default
    private Boolean extendedTeamStats = false;

    @Builder.Default
    private Boolean ballspotting = false;
    @Builder.Default
    private Boolean commentary = false;

    // Assignment
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scout_id")
    private User scout;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "operator_id")
    private User operator;

    @Column(name = "round_number")
    private Integer roundNumber;

    @Column(name = "ground_neutral")
    @Builder.Default
    private Boolean groundNeutral = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
