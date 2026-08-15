package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.TrafficLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrafficLogRepository extends JpaRepository<TrafficLog, Long> {
    List<TrafficLog> findBySensorId(String sensorId);
}
