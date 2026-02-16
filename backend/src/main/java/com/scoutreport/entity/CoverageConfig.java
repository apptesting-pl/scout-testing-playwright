package com.scoutreport.entity;

import com.scoutreport.entity.enums.CoverageLevel;
import com.scoutreport.entity.enums.DeviceType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "coverage_config")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CoverageConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sport_id", nullable = false)
    private Sport sport;

    @Column(name = "entry_type", nullable = false)
    private String entryType;

    @Enumerated(EnumType.STRING)
    @Column(name = "device_type", nullable = false)
    private DeviceType deviceType;

    @Enumerated(EnumType.STRING)
    @Column(name = "coverage_level", nullable = false)
    private CoverageLevel coverageLevel;
}
