package com.scoutreport.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CreateEventRequest {
    @NotNull
    private Long sportId;
    private Long competitionId;
    private Long seasonId;
    private String name;
    private Long homeTeamId;
    private Long awayTeamId;
    private String venue;
    @NotNull
    private LocalDateTime scheduledStart;
    private String coverageLevel;
    private Long scoutId;
    private Long operatorId;
}
