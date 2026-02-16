package com.scoutreport.dto.response;

import com.scoutreport.entity.EventScore;
import lombok.Data;

@Data
public class ScoreResponse {
    private Long eventId;
    private String eventName;
    private Integer homeScore;
    private Integer awayScore;
    private String periodScores;
    private String matchClock;
    private Integer ballPossessionHome;
    private Integer ballPossessionAway;
    private String status;
    private String matchStatus;

    public static ScoreResponse from(EventScore s) {
        ScoreResponse dto = new ScoreResponse();
        dto.setEventId(s.getEvent().getId());
        dto.setEventName(s.getEvent().getName());
        dto.setHomeScore(s.getHomeScore());
        dto.setAwayScore(s.getAwayScore());
        dto.setPeriodScores(s.getPeriodScores());
        dto.setMatchClock(s.getMatchClock());
        dto.setBallPossessionHome(s.getBallPossessionHome());
        dto.setBallPossessionAway(s.getBallPossessionAway());
        dto.setStatus(s.getEvent().getStatus().name());
        dto.setMatchStatus(s.getEvent().getMatchStatus());
        return dto;
    }
}
