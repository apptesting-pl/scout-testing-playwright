package com.scoutreport.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateEntryRequest {
    @NotBlank
    private String entryType;
    private Integer matchTime;
    private String matchClock;
    private Integer stoppageTime;
    private String stoppageTimeClock;
    private String competitor;  // "home" or "away"
    private Integer period;
    private String periodType;
    private Integer posX;
    private Integer posY;
    private Integer homeScore;
    private Integer awayScore;
    private String players;     // JSON string
    private String outcome;
}
