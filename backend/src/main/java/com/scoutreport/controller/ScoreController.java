package com.scoutreport.controller;

import com.scoutreport.dto.response.ScoreResponse;
import com.scoutreport.service.ScoreService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ScoreController {

    private final ScoreService scoreService;

    @GetMapping("/events/{eventId}/scores")
    public ResponseEntity<ScoreResponse> getScore(@PathVariable Long eventId) {
        return ResponseEntity.ok(scoreService.getScore(eventId));
    }

    @GetMapping("/scores/live")
    public ResponseEntity<List<ScoreResponse>> getLiveScores() {
        return ResponseEntity.ok(scoreService.getLiveScores());
    }
}
