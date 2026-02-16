package com.scoutreport.controller;

import com.scoutreport.dto.request.CreateSummaryRequest;
import com.scoutreport.dto.response.SummaryResponse;
import com.scoutreport.entity.User;
import com.scoutreport.service.SummaryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class SummaryController {

    private final SummaryService summaryService;

    @PostMapping("/api/events/{eventId}/summary")
    @PreAuthorize("hasAnyRole('OPERATOR', 'ADMIN')")
    public ResponseEntity<SummaryResponse> createSummary(
            @PathVariable Long eventId,
            @Valid @RequestBody CreateSummaryRequest request,
            @AuthenticationPrincipal User operator) {
        return ResponseEntity.ok(SummaryResponse.from(summaryService.createSummary(eventId, request, operator)));
    }

    @PutMapping("/api/summaries/{id}/approve")
    @PreAuthorize("hasAnyRole('OPERATOR', 'ADMIN')")
    public ResponseEntity<SummaryResponse> approve(@PathVariable Long id) {
        return ResponseEntity.ok(SummaryResponse.from(summaryService.approveSummary(id)));
    }

    @PutMapping("/api/summaries/{id}/publish")
    @PreAuthorize("hasAnyRole('OPERATOR', 'ADMIN')")
    public ResponseEntity<SummaryResponse> publish(@PathVariable Long id) {
        return ResponseEntity.ok(SummaryResponse.from(summaryService.publishSummary(id)));
    }
}
