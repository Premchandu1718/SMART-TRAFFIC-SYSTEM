package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.TrafficSignal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TrafficSignalRepository extends JpaRepository<TrafficSignal, Long> {
    Optional<TrafficSignal> findBySignalId(String signalId);
}
