package com.scoutreport.repository;

import com.scoutreport.entity.EventEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface EventEntryRepository extends JpaRepository<EventEntry, Long> {

    @Query("SELECT e FROM EventEntry e WHERE e.event.id = :eventId AND e.isDeleted = false ORDER BY e.matchTime ASC, e.createdAt ASC")
    List<EventEntry> findByEventIdOrdered(@Param("eventId") Long eventId);

    @Query("SELECT e FROM EventEntry e WHERE e.event.id = :eventId AND e.isDeleted = false AND e.createdAt > :since ORDER BY e.createdAt ASC")
    List<EventEntry> findByEventIdSince(@Param("eventId") Long eventId, @Param("since") LocalDateTime since);

    @Query("SELECT e FROM EventEntry e WHERE e.event.id = :eventId AND e.entryType = :entryType AND e.isDeleted = false")
    List<EventEntry> findByEventIdAndEntryType(@Param("eventId") Long eventId, @Param("entryType") String entryType);

    long countByEventIdAndIsDeletedFalse(Long eventId);
}
