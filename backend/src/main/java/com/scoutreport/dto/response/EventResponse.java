package com.scoutreport.dto.response;

import com.scoutreport.entity.Event;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class EventResponse {
    private Long id;
    private String srId;
    private String name;
    private String sportName;
    private String competitionName;
    private String homeTeamName;
    private String awayTeamName;
    private String venue;
    private LocalDateTime scheduledStart;
    private LocalDateTime actualStart;
    private String status;
    private String matchStatus;
    private String coverageLevel;
    private Long scoutId;
    private String scoutName;
    private Long operatorId;
    // Score (populated separately)
    private Integer homeScore;
    private Integer awayScore;
    private String matchClock;

    public static EventResponse from(Event e) {
        EventResponse dto = new EventResponse();
        dto.setId(e.getId());
        dto.setSrId(e.getSrId());
        dto.setName(e.getName());
        dto.setSportName(e.getSport() != null ? e.getSport().getName() : null);
        dto.setCompetitionName(e.getCompetition() != null ? e.getCompetition().getName() : null);
        dto.setHomeTeamName(e.getHomeTeam() != null ? e.getHomeTeam().getName() : null);
        dto.setAwayTeamName(e.getAwayTeam() != null ? e.getAwayTeam().getName() : null);
        dto.setVenue(e.getVenue());
        dto.setScheduledStart(e.getScheduledStart());
        dto.setActualStart(e.getActualStart());
        dto.setStatus(e.getStatus().name());
        dto.setMatchStatus(e.getMatchStatus());
        dto.setCoverageLevel(e.getCoverageLevel().name());
        dto.setScoutId(e.getScout() != null ? e.getScout().getId() : null);
        dto.setScoutName(e.getScout() != null ? e.getScout().getFullName() : null);
        dto.setOperatorId(e.getOperator() != null ? e.getOperator().getId() : null);
        return dto;
    }
}
