package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.bus.BusSummary;
import com.prem.smarttrafficsystem.dto.bus.DriverRequest;
import com.prem.smarttrafficsystem.dto.bus.DriverResponse;
import com.prem.smarttrafficsystem.entity.Driver;
import com.prem.smarttrafficsystem.entity.DriverStatus;
import com.prem.smarttrafficsystem.repository.DriverRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DriverService {

    private final DriverRepository driverRepository;

    public DriverService(DriverRepository driverRepository) {
        this.driverRepository = driverRepository;
    }

    public List<DriverResponse> getDrivers() {
        return driverRepository.findAll().stream()
                .sorted((a, b) -> a.getName().compareTo(b.getName()))
                .map(this::toResponse)
                .toList();
    }

    public DriverResponse createDriver(DriverRequest request) {
        Driver driver = new Driver();
        applyRequest(driver, request);
        return toResponse(driverRepository.save(driver));
    }

    public DriverResponse updateDriver(Long id, DriverRequest request) {
        Driver driver = driverRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Driver not found"));
        applyRequest(driver, request);
        return toResponse(driverRepository.save(driver));
    }

    private void applyRequest(Driver driver, DriverRequest request) {
        if (request.getDriverId() != null) driver.setDriverId(request.getDriverId());
        if (request.getName() != null) driver.setName(request.getName());
        if (request.getLicenseNumber() != null) driver.setLicenseNumber(request.getLicenseNumber());
        if (request.getPhone() != null) driver.setPhone(request.getPhone());
        if (request.getEmail() != null) driver.setEmail(request.getEmail());
        if (request.getStatus() != null) driver.setStatus(DriverStatus.valueOf(request.getStatus().toUpperCase()));
    }

    private DriverResponse toResponse(Driver driver) {
        BusSummary busSummary = driver.getAssignedBus() != null
                ? new BusSummary(driver.getAssignedBus().getId(), driver.getAssignedBus().getBusId(),
                    driver.getAssignedBus().getStatus().name(), driver.getAssignedBus().getCurrentPassengers())
                : null;

        return new DriverResponse(
                driver.getId(), driver.getDriverId(), driver.getName(), driver.getLicenseNumber(),
                driver.getPhone(), driver.getEmail(), driver.getStatus().name(),
                driver.getOnTimePercentage(), driver.getTotalTrips(), busSummary,
                driver.isFlaggedForReview(), driver.getFlagReason()
        );
    }
}
