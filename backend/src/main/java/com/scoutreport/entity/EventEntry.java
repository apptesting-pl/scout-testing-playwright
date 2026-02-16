package com.scoutreport.entity;

import com.scoutreport.entity.enums.Competitor;
import com.scoutreport.entity.enums.DeviceType;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "event_entries")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class EventEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "sr_id")
    private Long srId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scout_id", nullable = false)
    private User scout;

    @Column(name = "entry_type", nullable = false)
    private String entryType;

    @Column(name = "match_time")
    private Integer matchTime;

    @Column(name = "match_clock")
    private String matchClock;

    @Column(name = "stoppage_time")
    private Integer stoppageTime;

    @Column(name = "stoppage_time_clock")
    private String stoppageTimeClock;

    @Enumerated(EnumType.STRING)
    private Competitor competitor;

    private Integer period;

    @Column(name = "period_type")
    @Builder.Default
    private String periodType = "regular_period";

    @Column(name = "pos_x")
    private Integer posX;

    @Column(name = "pos_y")
    private Integer posY;

    @Column(name = "home_score")
    private Integer homeScore;

    @Column(name = "away_score")
    private Integer awayScore;

    @Column(columnDefinition = "JSON")
    private String players;

    private String outcome;

    @Enumerated(EnumType.STRING)
    @Column(name = "device_type")
    private DeviceType deviceType;

    @Column(name = "is_confirmed")
    @Builder.Default
    private Boolean isConfirmed = false;

    @Column(name = "is_deleted")
    @Builder.Default
    private Boolean isDeleted = false;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
