package com.scoutreport.service;

import com.scoutreport.dto.request.CreateEventRequest;
import com.scoutreport.dto.request.UpdateStatusRequest;
import com.scoutreport.dto.response.EventResponse;
import com.scoutreport.entity.*;
import com.scoutreport.entity.enums.EventStatus;
import com.scoutreport.exception.InvalidStateTransitionException;
import com.scoutreport.exception.ResourceNotFoundException;
import com.scoutreport.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private final EventScoreRepository scoreRepository;
    private final SportRepository sportRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    public List<EventResponse> getAllEvents() {
        return eventRepository.findAll().stream()
                .map(this::toResponseWithScore)
                .collect(Collectors.toList());
    }

    public List<EventResponse> getLiveEvents() {
        return eventRepository.findLiveEvents().stream()
                .map(this::toResponseWithScore)
                .collect(Collectors.toList());
    }

    public List<EventResponse> getEventsByStatus(String statusStr) {
        EventStatus status = EventStatus.valueOf(statusStr.toUpperCase());
        return eventRepository.findByStatus(status).stream()
                .map(this::toResponseWithScore)
                .collect(Collectors.toList());
    }

    public List<EventResponse> getEventsForScoutToday(Long scoutId) {
        LocalDateTime start = LocalDate.now().atStartOfDay();
        LocalDateTime end = LocalDate.now().atTime(LocalTime.MAX);
        return eventRepository.findByScoutIdAndDateRange(scoutId, start, end).stream()
                .map(this::toResponseWithScore)
                .collect(Collectors.toList());
    }

    public List<EventResponse> getTodayEvents() {
        LocalDateTime start = LocalDate.now().atStartOfDay();
        LocalDateTime end = LocalDate.now().atTime(LocalTime.MAX);
        return eventRepository.findByDateRange(start, end).stream()
                .map(this::toResponseWithScore)
                .collect(Collectors.toList());
    }

    public EventResponse getEventById(Long id) {
        Event event = findEventOrThrow(id);
        return toResponseWithScore(event);
    }

    @Transactional
    public EventResponse updateStatus(Long id, UpdateStatusRequest request, User currentUser) {
        Event event = findEventOrThrow(id);
        EventStatus newStatus = EventStatus.valueOf(request.getStatus().toUpperCase());

        if (!event.getStatus().canTransitionTo(newStatus)) {
            throw new InvalidStateTransitionException(event.getStatus().name(), newStatus.name());
        }

        String oldStatus = event.getStatus().name();
        event.setStatus(newStatus);

        if (request.getMatchStatus() != null) {
            event.setMatchStatus(request.getMatchStatus());
        }

        if (newStatus == EventStatus.LIVE && event.getActualStart() == null) {
            event.setActualStart(LocalDateTime.now());
        }
        if (newStatus == EventStatus.ENDED || newStatus == EventStatus.CLOSED) {
            event.setActualEnd(LocalDateTime.now());
        }

        eventRepository.save(event);

        // Create score record if going LIVE and none exists
        if (newStatus == EventStatus.LIVE && scoreRepository.findByEventId(id).isEmpty()) {
            EventScore score = EventScore.builder()
                    .event(event)
                    .homeScore(0)
                    .awayScore(0)
                    .build();
            scoreRepository.save(score);
        }

        auditLogService.log(currentUser, "STATUS_CHANGE", "Event", id,
                "{\"status\":\"" + oldStatus + "\"}",
                "{\"status\":\"" + newStatus.name() + "\"}");

        return toResponseWithScore(event);
    }

    @Transactional
    public EventResponse createEvent(CreateEventRequest request) {
        Sport sport = sportRepository.findById(request.getSportId())
                .orElseThrow(() -> new ResourceNotFoundException("Sport", request.getSportId()));

        Event event = Event.builder()
                .sport(sport)
                .name(request.getName())
                .venue(request.getVenue())
                .scheduledStart(request.getScheduledStart())
                .status(EventStatus.NOT_STARTED)
                .matchStatus("not_started")
                .build();

        if (request.getScoutId() != null) {
            event.setScout(userRepository.findById(request.getScoutId()).orElse(null));
        }
        if (request.getOperatorId() != null) {
            event.setOperator(userRepository.findById(request.getOperatorId()).orElse(null));
        }

        return EventResponse.from(eventRepository.save(event));
    }

    public Event findEventOrThrow(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event", id));
    }

    private EventResponse toResponseWithScore(Event event) {
        EventResponse dto = EventResponse.from(event);
        scoreRepository.findByEventId(event.getId()).ifPresent(score -> {
            dto.setHomeScore(score.getHomeScore());
            dto.setAwayScore(score.getAwayScore());
            dto.setMatchClock(score.getMatchClock());
        });
        return dto;
    }
}
