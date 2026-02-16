package com.scoutreport.repository;

import com.scoutreport.entity.Event;
import com.scoutreport.entity.enums.EventStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {
    List<Event> findByStatus(EventStatus status);

    @Query("SELECT e FROM Event e WHERE e.status = 'LIVE' ORDER BY e.scheduledStart")
    List<Event> findLiveEvents();

    List<Event> findByScoutId(Long scoutId);

    @Query("SELECT e FROM Event e WHERE e.scout.id = :scoutId AND e.scheduledStart BETWEEN :start AND :end ORDER BY e.scheduledStart")
    List<Event> findByScoutIdAndDateRange(
        @Param("scoutId") Long scoutId,
        @Param("start") LocalDateTime start,
        @Param("end") LocalDateTime end
    );

    @Query("SELECT e FROM Event e WHERE e.scheduledStart BETWEEN :start AND :end ORDER BY e.scheduledStart")
    List<Event> findByDateRange(
        @Param("start") LocalDateTime start,
        @Param("end") LocalDateTime end
    );

    List<Event> findByStatusIn(List<EventStatus> statuses);

    List<Event> findByOperatorId(Long operatorId);
}
