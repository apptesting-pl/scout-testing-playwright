package com.scoutreport.service;

import com.scoutreport.dto.response.ScoreResponse;
import com.scoutreport.exception.ResourceNotFoundException;
import com.scoutreport.repository.EventScoreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ScoreService {

    private final EventScoreRepository scoreRepository;

    public ScoreResponse getScore(Long eventId) {
        return scoreRepository.findByEventId(eventId)
                .map(ScoreResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Score for event", eventId));
    }

    public List<ScoreResponse> getLiveScores() {
        return scoreRepository.findLiveScores().stream()
                .map(ScoreResponse::from)
                .collect(Collectors.toList());
    }
}
