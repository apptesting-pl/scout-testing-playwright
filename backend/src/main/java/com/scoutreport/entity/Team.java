package com.scoutreport.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "teams")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Team {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "sr_id", unique = true)
    private String srId;

    @Column(nullable = false)
    private String name;

    private String abbreviation;
    private String country;

    @Column(name = "country_code")
    private String countryCode;

    @Column(columnDefinition = "ENUM('male', 'female')")
    @Builder.Default
    private String gender = "male";
}
