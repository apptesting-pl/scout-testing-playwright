package com.scoutreport.controller;

import com.scoutreport.entity.AuditLog;
import com.scoutreport.repository.CompetitionRepository;
import com.scoutreport.repository.SportRepository;
import com.scoutreport.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AdminController {

    private final SportRepository sportRepository;
    private final CompetitionRepository competitionRepository;
    private final AuditLogService auditLogService;

    @GetMapping("/sports")
    public ResponseEntity<?> getSports() {
        return ResponseEntity.ok(sportRepository.findAll());
    }

    @GetMapping("/competitions")
    public ResponseEntity<?> getCompetitions(@RequestParam(required = false) Long sportId) {
        if (sportId != null) {
            return ResponseEntity.ok(competitionRepository.findBySportId(sportId));
        }
        return ResponseEntity.ok(competitionRepository.findAll());
    }

    @GetMapping("/audit-log")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<AuditLog>> getAuditLog(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(auditLogService.getAuditLog(page, size));
    }
}
