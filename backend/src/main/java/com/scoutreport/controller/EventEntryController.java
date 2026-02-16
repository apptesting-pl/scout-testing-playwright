package com.scoutreport.controller;

import com.scoutreport.dto.request.CreateEntryRequest;
import com.scoutreport.dto.response.EventEntryResponse;
import com.scoutreport.entity.User;
import com.scoutreport.service.EventEntryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class EventEntryController {

    private final EventEntryService entryService;

    @GetMapping("/api/events/{eventId}/timeline")
    public ResponseEntity<List<EventEntryResponse>> getTimeline(@PathVariable Long eventId) {
        return ResponseEntity.ok(entryService.getTimeline(eventId));
    }

    @PostMapping("/api/events/{eventId}/entries")
    public ResponseEntity<EventEntryResponse> createEntry(
            @PathVariable Long eventId,
            @Valid @RequestBody CreateEntryRequest request,
            @AuthenticationPrincipal User scout) {
        return ResponseEntity.ok(entryService.createEntry(eventId, request, scout));
    }

    @PutMapping("/api/entries/{entryId}/confirm")
    @PreAuthorize("hasAnyRole('OPERATOR', 'ADMIN')")
    public ResponseEntity<EventEntryResponse> confirmEntry(
            @PathVariable Long entryId,
            @AuthenticationPrincipal User operator) {
        return ResponseEntity.ok(entryService.confirmEntry(entryId, operator));
    }

    @DeleteMapping("/api/entries/{entryId}")
    @PreAuthorize("hasAnyRole('OPERATOR', 'ADMIN')")
    public ResponseEntity<Void> deleteEntry(
            @PathVariable Long entryId,
            @AuthenticationPrincipal User operator) {
        entryService.deleteEntry(entryId, operator);
        return ResponseEntity.noContent().build();
    }
}
