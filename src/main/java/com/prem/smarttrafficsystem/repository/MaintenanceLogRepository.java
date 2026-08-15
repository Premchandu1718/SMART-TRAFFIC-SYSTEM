package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.MaintenanceLog;
import com.prem.smarttrafficsystem.entity.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MaintenanceLogRepository extends JpaRepository<MaintenanceLog, Long> {
    List<MaintenanceLog> findByVehicleRefAndVehicleType(Long vehicleRef, VehicleType vehicleType);
}
