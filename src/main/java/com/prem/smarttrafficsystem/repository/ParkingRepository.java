package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.Parking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ParkingRepository extends JpaRepository<Parking, Long> {
    Optional<Parking> findByParkingId(String parkingId);
}
