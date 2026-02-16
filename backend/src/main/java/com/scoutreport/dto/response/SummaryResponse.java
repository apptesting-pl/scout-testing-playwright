package com.scoutreport.dto.response;

import com.scoutreport.entity.EventSummary;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class SummaryResponse {
    private Long id;
    private Long eventId;
    private Long operatorId;
    private String summaryText;
    private String status;
    private LocalDateTime approvedAt;
    private LocalDateTime publishedAt;
    private LocalDateTime createdAt;

    public static SummaryResponse from(EventSummary s) {
        SummaryResponse dto = new SummaryResponse();
        dto.setId(s.getId());
        dto.setEventId(s.getEvent() != null ? s.getEvent().getId() : null);
        dto.setOperatorId(s.getOperator() != null ? s.getOperator().getId() : null);
        dto.setSummaryText(s.getSummaryText());
        dto.setStatus(s.getStatus().name());
        dto.setApprovedAt(s.getApprovedAt());
        dto.setPublishedAt(s.getPublishedAt());
        dto.setCreatedAt(s.getCreatedAt());
        return dto;
    }
}
