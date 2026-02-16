package com.scoutreport.service;

import com.scoutreport.dto.request.CreateSummaryRequest;
import com.scoutreport.entity.Event;
import com.scoutreport.entity.EventSummary;
import com.scoutreport.entity.User;
import com.scoutreport.entity.enums.SummaryStatus;
import com.scoutreport.exception.ResourceNotFoundException;
import com.scoutreport.repository.EventRepository;
import com.scoutreport.repository.EventSummaryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class SummaryService {

    private final EventSummaryRepository summaryRepository;
    private final EventRepository eventRepository;

    @Transactional
    public EventSummary createSummary(Long eventId, CreateSummaryRequest request, User operator) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event", eventId));

        EventSummary summary = EventSummary.builder()
                .event(event)
                .operator(operator)
                .summaryText(request.getSummaryText())
                .status(SummaryStatus.DRAFT)
                .build();

        return summaryRepository.save(summary);
    }

    @Transactional
    public EventSummary approveSummary(Long summaryId) {
        EventSummary summary = summaryRepository.findById(summaryId)
                .orElseThrow(() -> new ResourceNotFoundException("Summary", summaryId));
        summary.setStatus(SummaryStatus.APPROVED);
        summary.setApprovedAt(LocalDateTime.now());
        return summaryRepository.save(summary);
    }

    @Transactional
    public EventSummary publishSummary(Long summaryId) {
        EventSummary summary = summaryRepository.findById(summaryId)
                .orElseThrow(() -> new ResourceNotFoundException("Summary", summaryId));
        if (summary.getStatus() != SummaryStatus.APPROVED) {
            throw new IllegalArgumentException("Summary must be approved before publishing");
        }
        summary.setStatus(SummaryStatus.PUBLISHED);
        summary.setPublishedAt(LocalDateTime.now());
        return summaryRepository.save(summary);
    }
}
