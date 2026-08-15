package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.Bus;
import com.prem.smarttrafficsystem.entity.BusStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BusRepository extends JpaRepository<Bus, Long> {
    Optional<Bus> findByBusId(String busId);
    List<Bus> findByStatus(BusStatus status);
}
