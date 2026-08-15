package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.admin.*;
import com.prem.smarttrafficsystem.entity.*;
import com.prem.smarttrafficsystem.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final BusRepository busRepository;
    private final IncidentRepository incidentRepository;
    private final IoTDeviceRepository iotDeviceRepository;
    private final AuditLogRepository auditLogRepository;
    private final TrafficLogRepository trafficLogRepository;

    private static final Set<IncidentStatus> ACTIVE_STATUSES = Set.of(
            IncidentStatus.REPORTED, IncidentStatus.TRIAGED, IncidentStatus.ASSIGNED,
            IncidentStatus.RESPONDING, IncidentStatus.ON_SCENE, IncidentStatus.RESOLVING
    );

    public AdminDashboardService(UserRepository userRepository, BusRepository busRepository,
                                  IncidentRepository incidentRepository, IoTDeviceRepository iotDeviceRepository,
                                  AuditLogRepository auditLogRepository, TrafficLogRepository trafficLogRepository) {
        this.userRepository = userRepository;
        this.busRepository = busRepository;
        this.incidentRepository = incidentRepository;
        this.iotDeviceRepository = iotDeviceRepository;
        this.auditLogRepository = auditLogRepository;
        this.trafficLogRepository = trafficLogRepository;
    }

    public DashboardStatsResponse getDashboardStats() {
        List<User> users = userRepository.findAll();
        List<Bus> buses = busRepository.findAll();
        List<Incident> incidents = incidentRepository.findAll();
        List<IoTDevice> devices = iotDeviceRepository.findAll();

        long totalUsers = users.size();
        long activeUsers = users.stream().filter(User::isActive).count();
        long totalBuses = buses.size();
        long activeBuses = buses.stream().filter(b -> b.getStatus() == BusStatus.ACTIVE).count();

        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        long activeIncidents = incidents.stream().filter(i -> ACTIVE_STATUSES.contains(i.getStatus())).count();
        long resolvedToday = incidents.stream()
                .filter(i -> i.getStatus() == IncidentStatus.RESOLVED
                        && i.getResolvedAt() != null && !i.getResolvedAt().isBefore(todayStart))
                .count();

        long totalDevices = devices.size();
        long onlineDevices = devices.stream().filter(d -> d.getStatus() == DeviceStatus.ONLINE).count();

        Map<String, Long> usersByRole = users.stream()
                .collect(Collectors.groupingBy(u -> u.getRole().name(), Collectors.counting()));

        List<AuditLogItem> recentAudit = auditLogRepository.findAll().stream()
                .sorted((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()))
                .limit(20)
                .map(a -> new AuditLogItem(a.getId(), a.getUserName(), a.getUserRole(), a.getAction(),
                        a.getEntity(), a.getEntityId(), a.getDetails(), a.getIp(), a.getTimestamp()))
                .toList();

        return new DashboardStatsResponse(
                new CountPair(totalUsers, activeUsers),
                new CountPair(totalBuses, activeBuses),
                new IncidentCountPair(activeIncidents, resolvedToday),
                new CountPair(totalDevices, onlineDevices),
                usersByRole, recentAudit
        );
    }

    public AuditLogPageResponse getAuditLogs(String userSearch, String role, String action,
                                              LocalDateTime from, LocalDateTime to, int limit, int page) {
        List<AuditLog> filtered = auditLogRepository.findAll().stream()
                .filter(a -> userSearch == null || (a.getUserName() != null && a.getUserName().toLowerCase().contains(userSearch.toLowerCase())))
                .filter(a -> role == null || role.equalsIgnoreCase(a.getUserRole()))
                .filter(a -> action == null || action.equalsIgnoreCase(a.getAction()))
                .filter(a -> from == null || !a.getTimestamp().isBefore(from))
                .filter(a -> to == null || !a.getTimestamp().isAfter(to))
                .sorted((a, b) -> b.getTimestamp().compareTo(a.getTimestamp()))
                .toList();

        long total = filtered.size();
        int fromIndex = Math.min((page - 1) * limit, filtered.size());
        int toIndex = Math.min(fromIndex + limit, filtered.size());

        List<AuditLogItem> data = filtered.subList(fromIndex, toIndex).stream()
                .map(a -> new AuditLogItem(a.getId(), a.getUserName(), a.getUserRole(), a.getAction(),
                        a.getEntity(), a.getEntityId(), a.getDetails(), a.getIp(), a.getTimestamp()))
                .toList();

        return new AuditLogPageResponse(data, total);
    }

    public ReportResponse generateReport(String type, LocalDateTime from, LocalDateTime to) {
        LocalDateTime start = from != null ? from : LocalDateTime.now().minusDays(7);
        LocalDateTime end = to != null ? to : LocalDateTime.now();

        List<TrafficDayStat> traffic = null;
        List<IncidentTypeSeverityCount> incidentStats = null;
        List<BusStatusSummary> busStats = null;

        if (type == null || type.equals("traffic")) {
            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            Map<String, List<TrafficLog>> byDay = trafficLogRepository.findAll().stream()
                    .filter(t -> !t.getTimestamp().isBefore(start) && !t.getTimestamp().isAfter(end))
                    .collect(Collectors.groupingBy(t -> t.getTimestamp().format(fmt)));

            traffic = byDay.entrySet().stream()
                    .sorted(Map.Entry.comparingByKey())
                    .map(e -> new TrafficDayStat(
                            e.getKey(),
                            e.getValue().stream().mapToDouble(t -> t.getMetrics().getAverageSpeed()).average().orElse(0),
                            e.getValue().stream().mapToInt(t -> t.getMetrics().getVehicleCount()).average().orElse(0),
                            e.getValue().stream().mapToInt(t -> t.getMetrics().getCongestionScore()).average().orElse(0)
                    ))
                    .toList();
        }

        if (type == null || type.equals("incidents")) {
            Map<String, Long> grouped = incidentRepository.findAll().stream()
                    .filter(i -> !i.getCreatedAt().isBefore(start) && !i.getCreatedAt().isAfter(end))
                    .collect(Collectors.groupingBy(i -> i.getType().name() + "|" + i.getSeverity().name(), Collectors.counting()));

            incidentStats = grouped.entrySet().stream()
                    .map(e -> {
                        String[] parts = e.getKey().split("\\|");
                        return new IncidentTypeSeverityCount(parts[0], parts[1], e.getValue());
                    })
                    .toList();
        }

        if (type == null || type.equals("buses")) {
            busStats = busRepository.findAll().stream()
                    .map(b -> new BusStatusSummary(b.getBusId(), b.getStatus().name(), b.getCurrentPassengers()))
                    .toList();
        }

        return new ReportResponse(traffic, incidentStats, busStats, start, end);
    }
}
