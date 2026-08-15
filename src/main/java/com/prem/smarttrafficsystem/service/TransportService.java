package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.transport.TransportOverviewResponse;
import com.prem.smarttrafficsystem.entity.Bus;
import com.prem.smarttrafficsystem.entity.BusStatus;
import com.prem.smarttrafficsystem.entity.Driver;
import com.prem.smarttrafficsystem.entity.DriverStatus;
import com.prem.smarttrafficsystem.repository.BusRepository;
import com.prem.smarttrafficsystem.repository.BusRouteRepository;
import com.prem.smarttrafficsystem.repository.DriverRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Random;
import java.util.Set;

@Service
public class TransportService {

    private final BusRepository busRepository;
    private final DriverRepository driverRepository;
    private final BusRouteRepository busRouteRepository;
    private final Random random = new Random();

    private static final Set<DriverStatus> ON_DUTY_STATUSES = Set.of(DriverStatus.ON_DUTY, DriverStatus.AVAILABLE);

    public TransportService(BusRepository busRepository, DriverRepository driverRepository,
                             BusRouteRepository busRouteRepository) {
        this.busRepository = busRepository;
        this.driverRepository = driverRepository;
        this.busRouteRepository = busRouteRepository;
    }

    public TransportOverviewResponse getOverview() {
        List<Bus> buses = busRepository.findAll();
        List<Driver> drivers = driverRepository.findAll();

        long activeBuses = buses.stream().filter(b -> b.getStatus() == BusStatus.ACTIVE).count();
        long driversOnDuty = drivers.stream().filter(d -> ON_DUTY_STATUSES.contains(d.getStatus())).count();
        long activeRoutes = busRouteRepository.findAll().stream().filter(r -> r.isActive()).count();
        int totalPassengers = buses.stream().mapToInt(Bus::getCurrentPassengers).sum();

        int onTimePercentage = 85 + random.nextInt(12);
        double revenueToday = totalPassengers * 22.0;

        return new TransportOverviewResponse(buses.size(), activeBuses, drivers.size(), driversOnDuty,
                activeRoutes, totalPassengers, onTimePercentage, Math.round(revenueToday * 100) / 100.0);
    }
}
