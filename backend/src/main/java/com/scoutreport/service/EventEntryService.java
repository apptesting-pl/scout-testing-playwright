package com.scoutreport.service;

import com.scoutreport.dto.request.CreateEntryRequest;
import com.scoutreport.dto.response.EventEntryResponse;
import com.scoutreport.entity.*;
import com.scoutreport.entity.enums.Competitor;
import com.scoutreport.entity.enums.DeviceType;
import com.scoutreport.entity.enums.EventStatus;
import com.scoutreport.exception.CoverageViolationException;
import com.scoutreport.exception.ResourceNotFoundException;
import com.scoutreport.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventEntryService {

    private final EventEntryRepository entryRepository;
    private final EventRepository eventRepository;
    private final EventScoreRepository scoreRepository;
    private final CoverageConfigRepository coverageConfigRepository;
    private final AuditLogService auditLogService;

    public List<EventEntryResponse> getTimeline(Long eventId) {
        return entryRepository.findByEventIdOrdered(eventId).stream()
                .map(EventEntryResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public EventEntryResponse createEntry(Long eventId, CreateEntryRequest request, User scout) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", eventId));

        // Validate event is live or not_started (for match_started entry)
        if (event.getStatus() != EventStatus.LIVE && event.getStatus() != EventStatus.NOT_STARTED
                && event.getStatus() != EventStatus.SUSPENDED) {
            throw new IllegalArgumentException("Cannot add entries to event with status: " + event.getStatus());
        }

        // Validate coverage: check if this entry type is allowed for scout's device
        DeviceType deviceType = scout.getDeviceType();
        if (deviceType != null) {
            boolean allowed = coverageConfigRepository.existsBySportIdAndEntryTypeAndDeviceType(
                    event.getSport().getId(), request.getEntryType(), deviceType);
            if (!allowed) {
                throw new CoverageViolationException(request.getEntryType(), deviceType.name());
            }
        }

        EventEntry entry = EventEntry.builder()
                .event(event)
                .scout(scout)
                .entryType(request.getEntryType())
                .matchTime(request.getMatchTime())
                .matchClock(request.getMatchClock())
                .stoppageTime(request.getStoppageTime())
                .stoppageTimeClock(request.getStoppageTimeClock())
                .period(request.getPeriod())
                .periodType(request.getPeriodType() != null ? request.getPeriodType() : "regular_period")
                .posX(request.getPosX())
                .posY(request.getPosY())
                .homeScore(request.getHomeScore())
                .awayScore(request.getAwayScore())
                .players(request.getPlayers())
                .outcome(request.getOutcome())
                .deviceType(deviceType)
                .build();

        if (request.getCompetitor() != null) {
            entry.setCompetitor(Competitor.valueOf(request.getCompetitor()));
        }

        entry = entryRepository.save(entry);

        // Auto-update score on score_change events
        if ("score_change".equals(request.getEntryType()) && request.getHomeScore() != null) {
            updateScore(eventId, request.getHomeScore(), request.getAwayScore(), request.getMatchClock());
        }

        return EventEntryResponse.from(entry);
    }

    @Transactional
    public EventEntryResponse confirmEntry(Long entryId, User operator) {
        EventEntry entry = entryRepository.findById(entryId)
                .orElseThrow(() -> new ResourceNotFoundException("EventEntry", entryId));

        entry.setIsConfirmed(true);
        entryRepository.save(entry);

        auditLogService.log(operator, "CONFIRM_ENTRY", "EventEntry", entryId, null, null);

        return EventEntryResponse.from(entry);
    }

    @Transactional
    public void deleteEntry(Long entryId, User operator) {
        EventEntry entry = entryRepository.findById(entryId)
                .orElseThrow(() -> new ResourceNotFoundException("EventEntry", entryId));

        entry.setIsDeleted(true);
        entryRepository.save(entry);

        auditLogService.log(operator, "DELETE_ENTRY", "EventEntry", entryId, null, null);
    }

    private void updateScore(Long eventId, Integer homeScore, Integer awayScore, String matchClock) {
        EventScore score = scoreRepository.findByEventId(eventId).orElse(null);
        if (score != null) {
            score.setHomeScore(homeScore);
            score.setAwayScore(awayScore);
            if (matchClock != null) score.setMatchClock(matchClock);
            scoreRepository.save(score);
        }
    }
}
