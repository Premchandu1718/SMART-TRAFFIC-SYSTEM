package com.prem.smarttrafficsystem.repository;

import com.prem.smarttrafficsystem.entity.IoTDevice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface IoTDeviceRepository extends JpaRepository<IoTDevice, Long> {
    Optional<IoTDevice> findByDeviceId(String deviceId);
}
