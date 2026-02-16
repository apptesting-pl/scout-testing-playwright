package com.scoutreport.repository;

import com.scoutreport.entity.CoverageConfig;
import com.scoutreport.entity.enums.DeviceType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CoverageConfigRepository extends JpaRepository<CoverageConfig, Long> {
    List<CoverageConfig> findBySportIdAndDeviceType(Long sportId, DeviceType deviceType);
    boolean existsBySportIdAndEntryTypeAndDeviceType(Long sportId, String entryType, DeviceType deviceType);
}
