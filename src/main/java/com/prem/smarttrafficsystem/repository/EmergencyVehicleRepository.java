package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.EmergencyVehicle;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface EmergencyVehicleRepository extends JpaRepository<EmergencyVehicle, Long> {
    Optional<EmergencyVehicle> findByVehicleId(String vehicleId);
}
