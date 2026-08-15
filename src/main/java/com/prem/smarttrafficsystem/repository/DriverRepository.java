package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.Driver;
import com.prem.smarttrafficsystem.entity.DriverStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    Optional<Driver> findByDriverId(String driverId);
    List<Driver> findByStatus(DriverStatus status);
}
