package com.prem.smarttrafficsystem.service.scheduler;

import com.prem.smarttrafficsystem.service.RealtimeBroadcastService;
import com.prem.smarttrafficsystem.service.TrafficService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

// Replaces the original MERN backend/services/iotSimulator.js, which periodically
// pushed fresh sensor readings over Socket.IO. Requires @EnableScheduling on the
// main application class (added) to actually run.
@Component
public class TrafficSimulationScheduler {

    private final TrafficService trafficService;
    private final RealtimeBroadcastService broadcastService;

    public TrafficSimulationScheduler(TrafficService trafficService,
                                      RealtimeBroadcastService broadcastService) {
        this.trafficService = trafficService;
        this.broadcastService = broadcastService;
    }

    @Scheduled(fixedRate = 5000)
    public void broadcastTrafficSnapshot() {
        broadcastService.broadcastIotSnapshot(trafficService.getSensorSnapshots());
    }
}