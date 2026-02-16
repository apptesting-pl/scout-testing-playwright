package com.scoutreport.repository;

import com.scoutreport.entity.Competition;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CompetitionRepository extends JpaRepository<Competition, Long> {
    List<Competition> findBySportId(Long sportId);
}
