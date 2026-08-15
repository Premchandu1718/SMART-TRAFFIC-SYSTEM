package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.realtime.TrafficSensorSnapshot;
import com.prem.smarttrafficsystem.dto.traffic.*;
import com.prem.smarttrafficsystem.entity.TrafficLog;
import com.prem.smarttrafficsystem.repository.TrafficLogRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TrafficService {

    private final TrafficLogRepository trafficLogRepository;
    private final Random random = new Random();

    public TrafficService(TrafficLogRepository trafficLogRepository) {
        this.trafficLogRepository = trafficLogRepository;
    }

    // Most recent reading per sensor
    private List<TrafficLog> latestPerSensor() {
        Map<String, TrafficLog> latest = new LinkedHashMap<>();
        trafficLogRepository.findAll().forEach(log -> {
            TrafficLog existing = latest.get(log.getSensorId());
            if (existing == null || log.getTimestamp().isAfter(existing.getTimestamp())) {
                latest.put(log.getSensorId(), log);
            }
        });
        return new ArrayList<>(latest.values());
    }

    public List<TrafficLiveItem> getLiveTraffic() {
        return latestPerSensor().stream()
                .limit(50)
                .map(log -> new TrafficLiveItem(
                        log.getSensorId(), log.getLocation().getName(), log.getLocation().getRoad(),
                        log.getLocation().getCoordinates().getLat(), log.getLocation().getCoordinates().getLng(),
                        log.getMetrics().getVehicleCount(), log.getMetrics().getAverageSpeed(),
                        log.getMetrics().getCongestionLevel().name(), log.getTimestamp()
                ))
                .toList();
    }

    public List<HeatmapPoint> getCongestionHeatmap() {
        return latestPerSensor().stream()
                .map(log -> new HeatmapPoint(
                        log.getLocation().getName(),
                        log.getLocation().getCoordinates().getLat(), log.getLocation().getCoordinates().getLng(),
                        log.getMetrics().getCongestionScore()
                ))
                .toList();
    }

    public TrafficStatsResponse getStats(String period) {
        LocalDateTime cutoff = switch (period == null ? "24h" : period) {
            case "1h" -> LocalDateTime.now().minusHours(1);
            case "7d" -> LocalDateTime.now().minusDays(7);
            default -> LocalDateTime.now().minusHours(24);
        };

        List<TrafficLog> logs = trafficLogRepository.findAll().stream()
                .filter(l -> l.getTimestamp().isAfter(cutoff))
                .toList();

        Map<Integer, List<TrafficLog>> byHour = logs.stream()
                .collect(Collectors.groupingBy(l -> l.getTimestamp().getHour()));

        List<HourlyTrafficStat> hourly = new ArrayList<>();
        for (int h = 0; h < 24; h++) {
            List<TrafficLog> hourLogs = byHour.getOrDefault(h, List.of());
            double avgSpeed = hourLogs.stream().mapToDouble(l -> l.getMetrics().getAverageSpeed()).average().orElse(0);
            double avgVehicles = hourLogs.stream().mapToInt(l -> l.getMetrics().getVehicleCount()).average().orElse(0);
            double avgCongestion = hourLogs.stream().mapToInt(l -> l.getMetrics().getCongestionScore()).average().orElse(0);
            hourly.add(new HourlyTrafficStat(h, round1(avgSpeed), round1(avgVehicles), round1(avgCongestion)));
        }

        Map<String, Long> congestionDistribution = logs.stream()
                .collect(Collectors.groupingBy(l -> l.getMetrics().getCongestionLevel().name(), Collectors.counting()));

        double overallAvgSpeed = logs.stream().mapToDouble(l -> l.getMetrics().getAverageSpeed()).average().orElse(0);

        return new TrafficStatsResponse(hourly, congestionDistribution, round1(overallAvgSpeed));
    }

    public List<RouteOption> optimizeRoute(String from, String to) {
        List<RouteOption> options = new ArrayList<>();
        String[] levels = {"FREE", "MODERATE", "HEAVY"};
        String[] names = {"Fastest Route", "Alternative Route", "Scenic Route"};

        for (int i = 0; i < 3; i++) {
            double distance = 5 + random.nextDouble() * 15;
            int duration = (int) (distance * (2 + random.nextDouble() * 2));
            options.add(new RouteOption(names[i], round1(distance), duration, levels[random.nextInt(levels.length)]));
        }
        return options;
    }

    private double round1(double val) {
        return Math.round(val * 10) / 10.0;
    }

    // Used by TrafficSimulationScheduler to broadcast over WebSocket. Applies a small
    // transient jitter on top of the persisted reading so the live map/dashboards feel
    // alive between real data updates, without mutating the underlying seed data.
    public List<TrafficSensorSnapshot> getSensorSnapshots() {
        return latestPerSensor().stream()
                .map(log -> {
                    int jitteredVehicles = Math.max(0,
                            log.getMetrics().getVehicleCount() + random.nextInt(11) - 5);
                    double jitteredSpeed = Math.max(0,
                            log.getMetrics().getAverageSpeed() + (random.nextDouble() * 6 - 3));
                    int jitteredScore = Math.max(0, Math.min(100,
                            log.getMetrics().getCongestionScore() + random.nextInt(9) - 4));

                    return new TrafficSensorSnapshot(
                            log.getSensorId(),
                            new TrafficSensorSnapshot.LocationInfo(
                                    log.getLocation().getName(),
                                    log.getLocation().getZone(),
                                    new TrafficSensorSnapshot.CoordinatesInfo(
                                            log.getLocation().getCoordinates().getLat(),
                                            log.getLocation().getCoordinates().getLng()
                                    )
                            ),
                            new TrafficSensorSnapshot.MetricsInfo(
                                    jitteredVehicles,
                                    round1(jitteredSpeed),
                                    log.getMetrics().getCongestionLevel().name().toLowerCase(),
                                    jitteredScore,
                                    log.getMetrics().getWaitTime()
                            )
                    );
                })
                .toList();
    }
}