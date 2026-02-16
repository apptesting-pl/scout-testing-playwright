package com.scoutreport.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "competitions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Competition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "sr_id", unique = true)
    private String srId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sport_id", nullable = false)
    private Sport sport;

    @Column(nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private Competition parent;

    private String country;

    @Column(name = "country_code")
    private String countryCode;

    @Builder.Default
    private Integer tier = 5;

    @Column(columnDefinition = "ENUM('men', 'women')")
    @Builder.Default
    private String gender = "men";
}
