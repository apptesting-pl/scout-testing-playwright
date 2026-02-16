package com.scoutreport.dto.response;

import com.scoutreport.entity.EventEntry;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class EventEntryResponse {
    private Long id;
    private Long eventId;
    private String entryType;
    private Integer matchTime;
    private String matchClock;
    private Integer stoppageTime;
    private String competitor;
    private Integer period;
    private String periodType;
    private Integer posX;
    private Integer posY;
    private Integer homeScore;
    private Integer awayScore;
    private String players;
    private String outcome;
    private String deviceType;
    private Boolean isConfirmed;
    private LocalDateTime createdAt;
    private String scoutName;

    public static EventEntryResponse from(EventEntry e) {
        EventEntryResponse dto = new EventEntryResponse();
        dto.setId(e.getId());
        dto.setEventId(e.getEvent().getId());
        dto.setEntryType(e.getEntryType());
        dto.setMatchTime(e.getMatchTime());
        dto.setMatchClock(e.getMatchClock());
        dto.setStoppageTime(e.getStoppageTime());
        dto.setCompetitor(e.getCompetitor() != null ? e.getCompetitor().name() : null);
        dto.setPeriod(e.getPeriod());
        dto.setPeriodType(e.getPeriodType());
        dto.setPosX(e.getPosX());
        dto.setPosY(e.getPosY());
        dto.setHomeScore(e.getHomeScore());
        dto.setAwayScore(e.getAwayScore());
        dto.setPlayers(e.getPlayers());
        dto.setOutcome(e.getOutcome());
        dto.setDeviceType(e.getDeviceType() != null ? e.getDeviceType().name() : null);
        dto.setIsConfirmed(e.getIsConfirmed());
        dto.setCreatedAt(e.getCreatedAt());
        dto.setScoutName(e.getScout() != null ? e.getScout().getFullName() : null);
        return dto;
    }
}
