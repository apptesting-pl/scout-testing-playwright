package com.scoutreport.repository;

import com.scoutreport.entity.EventTeamStats;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface EventTeamStatsRepository extends JpaRepository<EventTeamStats, Long> {
    List<EventTeamStats> findByEventId(Long eventId);
    Optional<EventTeamStats> findByEventIdAndTeamId(Long eventId, Long teamId);
}
