package com.scoutreport.repository;

import com.scoutreport.entity.EventSummary;
import com.scoutreport.entity.enums.SummaryStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface EventSummaryRepository extends JpaRepository<EventSummary, Long> {
    List<EventSummary> findByEventId(Long eventId);
    Optional<EventSummary> findByEventIdAndStatus(Long eventId, SummaryStatus status);
}
