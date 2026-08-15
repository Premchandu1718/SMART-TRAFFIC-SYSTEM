package com.prem.smarttrafficsystem.service.scheduler;

import com.prem.smarttrafficsystem.dto.realtime.BusLocationUpdate;
import com.prem.smarttrafficsystem.entity.Bus;
import com.prem.smarttrafficsystem.entity.BusStatus;
import com.prem.smarttrafficsystem.repository.BusRepository;
import com.prem.smarttrafficsystem.service.RealtimeBroadcastService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

// Replaces the original MERN backend/services/gpsSimulator.js. Frontend's
// BusTracking page already says "GPS UPDATED EVERY 3s" in its UI copy, hence
// the 3000ms fixedRate here — kept aligned with what users are already told.
//
// Movement is persisted (not just broadcast) so a REST call to /api/buses
// between socket pushes still reflects a bus's latest known position.
@Component
public class BusGpsSimulationScheduler {

    private final BusRepository busRepository;
    private final RealtimeBroadcastService broadcastService;
    private final Random random = new Random();

    public BusGpsSimulationScheduler(BusRepository busRepository,
                                     RealtimeBroadcastService broadcastService) {
        this.busRepository = busRepository;
        this.broadcastService = broadcastService;
    }

    @Scheduled(fixedRate = 3000)
    @Transactional
    public void simulateAndBroadcastBusMovement() {
        List<Bus> activeBuses = busRepository.findByStatus(BusStatus.ACTIVE);

        for (Bus bus : activeBuses) {
            if (!bus.isOnline()) {
                continue;
            }

            // Small random walk around the bus's current position — enough to look
            // "live" on the map without the bus teleporting or leaving the city.
            double newLat = bus.getCurrentLocation().getLat() + (random.nextDouble() - 0.5) * 0.001;
            double newLng = bus.getCurrentLocation().getLng() + (random.nextDouble() - 0.5) * 0.001;
            double newSpeed = Math.max(0, Math.min(60, bus.getCurrentSpeed() + (random.nextDouble() - 0.5) * 8));
            int maxCapacity = bus.getCapacity().getTotal();
            int newPassengers = Math.max(0, Math.min(maxCapacity,
                    bus.getCurrentPassengers() + random.nextInt(5) - 2));

            bus.getCurrentLocation().setLat(newLat);
            bus.getCurrentLocation().setLng(newLng);
            bus.setCurrentSpeed(Math.round(newSpeed * 10) / 10.0);
            bus.setCurrentPassengers(newPassengers);
            bus.setLastPing(LocalDateTime.now());
            busRepository.save(bus);

            broadcastService.broadcastBusLocation(new BusLocationUpdate(
                    bus.getBusId(),
                    newLat,
                    newLng,
                    bus.getCurrentSpeed(),
                    newPassengers,
                    bus.getNextStop()
            ));
        }
    }
}