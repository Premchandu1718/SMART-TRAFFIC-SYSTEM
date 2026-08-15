package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.bus.*;
import com.prem.smarttrafficsystem.entity.*;
import com.prem.smarttrafficsystem.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Service
public class BusService {

    private final BusRepository busRepository;
    private final BusRouteRepository busRouteRepository;
    private final DriverRepository driverRepository;
    private final MaintenanceLogRepository maintenanceLogRepository;
    private final Random random = new Random();

    public BusService(BusRepository busRepository,
                       BusRouteRepository busRouteRepository,
                       DriverRepository driverRepository,
                       MaintenanceLogRepository maintenanceLogRepository) {
        this.busRepository = busRepository;
        this.busRouteRepository = busRouteRepository;
        this.driverRepository = driverRepository;
        this.maintenanceLogRepository = maintenanceLogRepository;
    }

    public List<BusResponse> getBuses(String status, Long routeId, String search) {
        List<Bus> buses = busRepository.findAll();

        return buses.stream()
                .filter(b -> status == null || b.getStatus().name().equalsIgnoreCase(status))
                .filter(b -> routeId == null || (b.getAssignedRoute() != null && b.getAssignedRoute().getId().equals(routeId)))
                .filter(b -> search == null || search.isBlank()
                        || b.getBusId().toLowerCase().contains(search.toLowerCase())
                        || b.getRegistrationPlate().toLowerCase().contains(search.toLowerCase()))
                .sorted((a, b) -> a.getBusId().compareTo(b.getBusId()))
                .map(this::toResponse)
                .toList();
    }

    public BusResponse getBus(Long id) {
        Bus bus = busRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bus not found"));
        return toResponse(bus);
    }

    public List<MaintenanceLogResponse> getRecentMaintenance(Long busId) {
        return maintenanceLogRepository.findByVehicleRefAndVehicleType(busId, VehicleType.BUS)
                .stream()
                .sorted((a, b) -> b.getDate().compareTo(a.getDate()))
                .limit(10)
                .map(this::toMaintenanceResponse)
                .toList();
    }

    public BusResponse createBus(BusRequest request) {
        Bus bus = new Bus();
        applyRequest(bus, request);
        return toResponse(busRepository.save(bus));
    }

    public BusResponse updateBus(Long id, BusRequest request) {
        Bus bus = busRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bus not found"));
        applyRequest(bus, request);
        return toResponse(busRepository.save(bus));
    }

    public void deleteBus(Long id) {
        if (!busRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Bus not found");
        }
        busRepository.deleteById(id);
    }

    public MaintenanceLogResponse addMaintenance(Long busId, MaintenanceLogRequest request) {
        Bus bus = busRepository.findById(busId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Bus not found"));

        MaintenanceLog log = new MaintenanceLog();
        log.setVehicleRef(bus.getId());
        log.setVehicleType(VehicleType.BUS);
        log.setVehicleId(bus.getBusId());
        if (request.getType() != null) log.setType(MaintenanceType.valueOf(request.getType().toUpperCase()));
        log.setDescription(request.getDescription());
        log.setCost(request.getCost());
        log.setDate(request.getDate() != null ? request.getDate() : LocalDateTime.now());
        log.setNextDueDate(request.getNextDueDate());
        log.setPerformedBy(request.getPerformedBy());
        if (request.getStatus() != null) log.setStatus(MaintenanceStatus.valueOf(request.getStatus().toUpperCase()));
        log.setNotes(request.getNotes());

        return toMaintenanceResponse(maintenanceLogRepository.save(log));
    }

    public PassengerStatsResponse getPassengerStats() {
        List<Bus> activeBuses = busRepository.findByStatus(BusStatus.ACTIVE);

        int totalPassengers = activeBuses.stream().mapToInt(Bus::getCurrentPassengers).sum();
        int totalCapacity = activeBuses.stream().mapToInt(b -> b.getCapacity().getTotal()).sum();
        int overallLoad = totalCapacity > 0 ? Math.round((totalPassengers * 100f) / totalCapacity) : 0;
        int totalRevenue = Math.round(totalPassengers * 22);

        int busCount = Math.max(activeBuses.size(), 5);
        int currentHour = LocalTime.now().getHour();

        List<HourlyStat> hours = new ArrayList<>();
        for (int i = 0; i < 24; i++) {
            boolean isPeakAM = i >= 7 && i <= 10;
            boolean isPeakPM = i >= 17 && i <= 20;
            boolean isNight = i >= 23 || i <= 4;
            boolean isPeak = isPeakAM || isPeakPM;

            int basePerBus = isPeak ? 42 : isNight ? 8 : 22;
            int noise = Math.round((float) ((random.nextDouble() - 0.5) * 8));
            int passengers = Math.max(0, busCount * basePerBus + noise);

            int capacity = busCount * 50;
            int load = Math.min(99, Math.round((passengers * 100f) / capacity));
            int revenue = Math.round(passengers * 22);

            hours.add(new HourlyStat(
                    String.format("%02d:00", i),
                    passengers, load, revenue,
                    i == currentHour, isPeak
            ));
        }

        LiveStats live = new LiveStats(totalPassengers, totalRevenue, activeBuses.size(), overallLoad, totalCapacity);
        return new PassengerStatsResponse(hours, live);
    }

    private void applyRequest(Bus bus, BusRequest request) {
        if (request.getBusId() != null) bus.setBusId(request.getBusId());
        if (request.getRegistrationPlate() != null) bus.setRegistrationPlate(request.getRegistrationPlate());
        if (request.getMake() != null) bus.setMake(request.getMake());
        if (request.getModel() != null) bus.setModel(request.getModel());
        if (request.getYear() != null) bus.setYear(request.getYear());
        if (request.getFuelType() != null) bus.setFuelType(FuelType.valueOf(request.getFuelType().toUpperCase()));
        if (request.getGpsDeviceId() != null) bus.setGpsDeviceId(request.getGpsDeviceId());
        if (request.getStatus() != null) bus.setStatus(BusStatus.valueOf(request.getStatus().toUpperCase()));
        if (request.getColor() != null) bus.setColor(request.getColor());

        if (request.getAssignedDriverId() != null) {
            Driver driver = driverRepository.findById(request.getAssignedDriverId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Driver not found"));
            bus.setAssignedDriver(driver);
        }
        if (request.getAssignedRouteId() != null) {
            BusRoute route = busRouteRepository.findById(request.getAssignedRouteId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Route not found"));
            bus.setAssignedRoute(route);
        }
    }

    private BusResponse toResponse(Bus bus) {
        DriverSummary driverSummary = bus.getAssignedDriver() != null
                ? new DriverSummary(bus.getAssignedDriver().getId(), bus.getAssignedDriver().getName(), bus.getAssignedDriver().getDriverId())
                : null;
        RouteSummary routeSummary = bus.getAssignedRoute() != null
                ? new RouteSummary(bus.getAssignedRoute().getId(), bus.getAssignedRoute().getName(), bus.getAssignedRoute().getRouteId())
                : null;

        return new BusResponse(
                bus.getId(), bus.getBusId(), bus.getRegistrationPlate(), bus.getMake(), bus.getModel(), bus.getYear(),
                bus.getCapacity().getTotal(), bus.getFuelType().name(), bus.getGpsDeviceId(), bus.getStatus().name(),
                bus.getCurrentLocation().getLat(), bus.getCurrentLocation().getLng(), bus.getCurrentSpeed(),
                bus.getCurrentPassengers(), bus.getNextStop(), bus.getRouteProgress(), bus.isOnline(), bus.getColor(),
                driverSummary, routeSummary, bus.getCreatedAt(), bus.getUpdatedAt()
        );
    }

    private MaintenanceLogResponse toMaintenanceResponse(MaintenanceLog log) {
        return new MaintenanceLogResponse(
                log.getId(), log.getType().name(), log.getDescription(), log.getCost(),
                log.getDate(), log.getNextDueDate(), log.getPerformedBy(),
                log.getStatus().name(), log.getNotes()
        );
    }
}
