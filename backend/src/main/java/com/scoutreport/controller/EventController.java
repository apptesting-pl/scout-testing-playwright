package com.scoutreport.controller;

import com.scoutreport.dto.request.CreateEventRequest;
import com.scoutreport.dto.request.UpdateStatusRequest;
import com.scoutreport.dto.response.EventResponse;
import com.scoutreport.entity.User;
import com.scoutreport.repository.EventTeamStatsRepository;
import com.scoutreport.service.EventService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
@RequiredArgsConstructor
public class EventController {

    private final EventService eventService;
    private final EventTeamStatsRepository statsRepository;

    @GetMapping
    public ResponseEntity<List<EventResponse>> getEvents(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String date,
            @RequestParam(name = "scout_id", required = false) Long scoutId) {
        if (scoutId != null) {
            return ResponseEntity.ok(eventService.getEventsForScoutToday(scoutId));
        }
        if (status != null) {
            return ResponseEntity.ok(eventService.getEventsByStatus(status));
        }
        if ("today".equals(date)) {
            return ResponseEntity.ok(eventService.getTodayEvents());
        }
        return ResponseEntity.ok(eventService.getAllEvents());
    }

    @GetMapping("/live")
    public ResponseEntity<List<EventResponse>> getLiveEvents() {
        return ResponseEntity.ok(eventService.getLiveEvents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventResponse> getEvent(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.getEventById(id));
    }

    @GetMapping("/{id}/statistics")
    public ResponseEntity<?> getStatistics(@PathVariable Long id) {
        return ResponseEntity.ok(statsRepository.findByEventId(id));
    }

    @GetMapping("/my-assignments")
    public ResponseEntity<List<EventResponse>> getMyAssignments(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(eventService.getEventsForScoutToday(user.getId()));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<EventResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStatusRequest request,
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(eventService.updateStatus(id, request, user));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EventResponse> createEvent(@Valid @RequestBody CreateEventRequest request) {
        return ResponseEntity.ok(eventService.createEvent(request));
    }
}
