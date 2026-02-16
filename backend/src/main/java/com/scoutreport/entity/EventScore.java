package com.scoutreport.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "event_scores")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class EventScore {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false, unique = true)
    private Event event;

    @Column(name = "home_score")
    @Builder.Default
    private Integer homeScore = 0;

    @Column(name = "away_score")
    @Builder.Default
    private Integer awayScore = 0;

    @Column(name = "period_scores", columnDefinition = "JSON")
    private String periodScores;

    @Column(name = "match_clock")
    private String matchClock;

    @Column(name = "ball_possession_home")
    private Integer ballPossessionHome;

    @Column(name = "ball_possession_away")
    private Integer ballPossessionAway;

    @Column(name = "last_updated_at")
    private LocalDateTime lastUpdatedAt;

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        lastUpdatedAt = LocalDateTime.now();
    }
}
