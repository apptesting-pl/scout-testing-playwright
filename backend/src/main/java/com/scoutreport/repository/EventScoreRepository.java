package com.scoutreport.repository;

import com.scoutreport.entity.EventScore;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface EventScoreRepository extends JpaRepository<EventScore, Long> {
    Optional<EventScore> findByEventId(Long eventId);

    @Query("SELECT s FROM EventScore s JOIN s.event e WHERE e.status = 'LIVE'")
    List<EventScore> findLiveScores();
}
