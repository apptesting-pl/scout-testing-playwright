package com.scoutreport.entity;

import com.scoutreport.entity.enums.Competitor;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "event_team_stats")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class EventTeamStats {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id", nullable = false)
    private Team team;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Competitor qualifier;

    @Column(name = "corner_kicks") @Builder.Default private Integer cornerKicks = 0;
    @Builder.Default private Integer fouls = 0;
    @Column(name = "free_kicks") @Builder.Default private Integer freeKicks = 0;
    @Column(name = "goal_kicks") @Builder.Default private Integer goalKicks = 0;
    @Builder.Default private Integer offsides = 0;
    @Column(name = "throw_ins") @Builder.Default private Integer throwIns = 0;
    @Column(name = "shots_total") @Builder.Default private Integer shotsTotal = 0;
    @Column(name = "shots_on_target") @Builder.Default private Integer shotsOnTarget = 0;
    @Column(name = "shots_off_target") @Builder.Default private Integer shotsOffTarget = 0;
    @Column(name = "shots_blocked") @Builder.Default private Integer shotsBlocked = 0;
    @Column(name = "shots_saved") @Builder.Default private Integer shotsSaved = 0;
    @Column(name = "yellow_cards") @Builder.Default private Integer yellowCards = 0;
    @Column(name = "red_cards") @Builder.Default private Integer redCards = 0;
    @Column(name = "yellow_red_cards") @Builder.Default private Integer yellowRedCards = 0;
    @Builder.Default private Integer substitutions = 0;
    @Builder.Default private Integer injuries = 0;
    @Column(name = "ball_possession") private Integer ballPossession;
    @Column(name = "cards_given") @Builder.Default private Integer cardsGiven = 0;

    @Column(name = "last_updated_at")
    private LocalDateTime lastUpdatedAt;

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        lastUpdatedAt = LocalDateTime.now();
    }
}
