package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.incident.*;
import com.prem.smarttrafficsystem.entity.*;
import com.prem.smarttrafficsystem.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final TrafficSignalRepository signalRepository;
    private final RealtimeBroadcastService realtimeBroadcastService;

    private static final Map<IncidentStatus, List<IncidentStatus>> TRANSITIONS = new EnumMap<>(IncidentStatus.class);
    static {
        TRANSITIONS.put(IncidentStatus.REPORTED, List.of(IncidentStatus.TRIAGED, IncidentStatus.FALSE_ALARM));
        TRANSITIONS.put(IncidentStatus.TRIAGED, List.of(IncidentStatus.ASSIGNED, IncidentStatus.FALSE_ALARM));
        TRANSITIONS.put(IncidentStatus.ASSIGNED, List.of(IncidentStatus.RESPONDING));
        TRANSITIONS.put(IncidentStatus.RESPONDING, List.of(IncidentStatus.ON_SCENE));
        TRANSITIONS.put(IncidentStatus.ON_SCENE, List.of(IncidentStatus.RESOLVING));
        TRANSITIONS.put(IncidentStatus.RESOLVING, List.of(IncidentStatus.RESOLVED));
        TRANSITIONS.put(IncidentStatus.RESOLVED, List.of(IncidentStatus.REPORT_FILED, IncidentStatus.ARCHIVED));
        TRANSITIONS.put(IncidentStatus.REPORT_FILED, List.of(IncidentStatus.ARCHIVED));
        TRANSITIONS.put(IncidentStatus.FALSE_ALARM, List.of(IncidentStatus.ARCHIVED));
        TRANSITIONS.put(IncidentStatus.ARCHIVED, List.of());
    }

    private static final Set<IncidentStatus> ACTIVE_STATUSES = Set.of(
            IncidentStatus.REPORTED, IncidentStatus.TRIAGED, IncidentStatus.ASSIGNED,
            IncidentStatus.RESPONDING, IncidentStatus.ON_SCENE, IncidentStatus.RESOLVING
    );

    private final Random random = new Random();

    public IncidentService(IncidentRepository incidentRepository,
                           UserRepository userRepository,
                           NotificationRepository notificationRepository,
                           TrafficSignalRepository signalRepository,
                           RealtimeBroadcastService realtimeBroadcastService) {
        this.incidentRepository = incidentRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.signalRepository = signalRepository;
        this.realtimeBroadcastService = realtimeBroadcastService;
    }

    public IncidentPageResponse getIncidents(String status, String severity, String type,
                                             int limit, int page, String zone, String search) {
        List<Incident> filtered = incidentRepository.findAll().stream()
                .filter(i -> status == null || i.getStatus().name().equalsIgnoreCase(status))
                .filter(i -> severity == null || i.getSeverity().name().equalsIgnoreCase(severity))
                .filter(i -> type == null || i.getType().name().equalsIgnoreCase(type))
                .filter(i -> zone == null || zone.equalsIgnoreCase(i.getLocation().getZone()))
                .filter(i -> search == null || search.isBlank()
                        || (i.getLocation().getName() != null && i.getLocation().getName().toLowerCase().contains(search.toLowerCase())))
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .toList();

        long total = filtered.size();
        int fromIndex = Math.min((page - 1) * limit, filtered.size());
        int toIndex = Math.min(fromIndex + limit, filtered.size());
        List<IncidentResponse> pageData = filtered.subList(fromIndex, toIndex).stream()
                .map(this::toResponse)
                .toList();

        int pages = (int) Math.ceil((double) total / limit);
        return new IncidentPageResponse(pageData, total, page, pages);
    }

    public List<IncidentResponse> getActiveIncidents() {
        return incidentRepository.findAll().stream()
                .filter(i -> ACTIVE_STATUSES.contains(i.getStatus()))
                .sorted((a, b) -> {
                    int sev = b.getSeverity().ordinal() - a.getSeverity().ordinal();
                    return sev != 0 ? sev : b.getCreatedAt().compareTo(a.getCreatedAt());
                })
                .limit(100)
                .map(this::toResponse)
                .toList();
    }

    // Used by /api/citizen/nearby-incidents — a lighter-weight variant of getActiveIncidents,
    // capped smaller since it's for a citizen's home-screen widget, not a full dashboard.
    public List<IncidentResponse> getNearbyIncidents() {
        return incidentRepository.findAll().stream()
                .filter(i -> ACTIVE_STATUSES.contains(i.getStatus()))
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(10)
                .map(this::toResponse)
                .toList();
    }

    public List<IncidentResponse> getMyIncidents(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        return incidentRepository.findByReportedBy(user).stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(this::toResponse)
                .toList();
    }

    public IncidentResponse createIncident(CreateIncidentRequest request, Long currentUserId) {
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        IncidentSource source = switch (user.getRole()) {
            case CITIZEN -> IncidentSource.CITIZEN;
            case POLICE -> IncidentSource.POLICE;
            case EMERGENCY_SERVICES -> IncidentSource.EMERGENCY;
            default -> IncidentSource.SYSTEM;
        };

        Incident incident = new Incident();
        incident.setIncidentId(generateIncidentId());
        incident.setType(IncidentType.valueOf(request.getType().toUpperCase()));
        if (request.getSeverity() != null) incident.setSeverity(IncidentSeverity.valueOf(request.getSeverity().toUpperCase()));

        IncidentLocation location = new IncidentLocation();
        location.setName(request.getLocationName());
        location.setRoad(request.getRoad());
        location.setLandmark(request.getLandmark());
        location.setZone(request.getZone());
        if (request.getLat() != null || request.getLng() != null) {
            location.setCoordinates(new Coordinates(request.getLat(), request.getLng()));
        }
        incident.setLocation(location);

        incident.setDescription(request.getDescription());
        incident.setReportedBy(user);
        incident.setSource(source);
        if (request.getAffectedRoutes() != null) incident.setAffectedRoutes(request.getAffectedRoutes());

        Incident saved = incidentRepository.save(incident);

        List<User> notifyTargets = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.POLICE || u.getRole() == Role.ADMIN || u.getRole() == Role.EMERGENCY_SERVICES)
                .toList();

        for (User target : notifyTargets) {
            Notification notification = new Notification();
            notification.setUser(target);
            notification.setTitle("New " + saved.getType().name().replace("_", " ") + " — " + saved.getSeverity().name());
            notification.setMessage("📍 " + saved.getLocation().getName());
            notification.setType(NotificationType.INCIDENT);
            notification.setRelatedId(String.valueOf(saved.getId()));
            notificationRepository.save(notification);
        }

        if (saved.getSeverity() == IncidentSeverity.CRITICAL) {
            List<TrafficSignal> onlineSignals = signalRepository.findAll().stream()
                    .filter(s -> s.getStatus() == SignalStatus.ONLINE)
                    .limit(3)
                    .toList();

            for (TrafficSignal signal : onlineSignals) {
                signal.setCurrentPhase(SignalPhase.RED);
                signal.setOverridden(true);
                signal.setOverriddenBy(user);
                signal.setOverrideReason("Auto-override: critical incident at " + saved.getLocation().getName());
                signal.setOverrideAt(LocalDateTime.now());
                signalRepository.save(signal);
            }
        }

        IncidentResponse response = toResponse(saved);
        realtimeBroadcastService.broadcastIncidentNew(response);
        return response;
    }

    public IncidentResponse updateIncident(Long id, UpdateIncidentRequest request) {
        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Incident not found"));

        if (request.getStatus() != null) {
            IncidentStatus newStatus = IncidentStatus.valueOf(request.getStatus().toUpperCase());
            List<IncidentStatus> allowed = TRANSITIONS.getOrDefault(incident.getStatus(), List.of());
            if (!allowed.contains(newStatus)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Invalid transition: " + incident.getStatus() + " → " + newStatus + ". Allowed: " + allowed);
            }

            incident.setStatus(newStatus);
            if (newStatus == IncidentStatus.RESOLVED || newStatus == IncidentStatus.ARCHIVED
                    || newStatus == IncidentStatus.REPORT_FILED) {
                incident.setResolvedAt(LocalDateTime.now());
            }

            IncidentUpdate update = new IncidentUpdate();
            update.setMessage(request.getUpdateMessage() != null ? request.getUpdateMessage() : "Status changed to " + newStatus);
            update.setStatus(newStatus.name());
            update.setTimestamp(LocalDateTime.now());
            update.setIncident(incident);
            incident.getUpdates().add(update);
        }

        if (request.getAssignedTo() != null) {
            User assignee = userRepository.findById(request.getAssignedTo())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Assignee not found"));
            incident.setAssignedTo(assignee);
        }

        if (request.getEstimatedClearTime() != null) {
            incident.setEstimatedClearTime(request.getEstimatedClearTime());
        }

        if (request.getNote() != null) {
            IncidentNote noteEntity = new IncidentNote();
            noteEntity.setText(request.getNote());
            noteEntity.setTimestamp(LocalDateTime.now());
            noteEntity.setIncident(incident);
            incident.getNotes().add(noteEntity);
        }

        Incident saved = incidentRepository.save(incident);

        if (saved.getReportedBy() != null && request.getStatus() != null) {
            Notification notification = new Notification();
            notification.setUser(saved.getReportedBy());
            notification.setTitle("Your incident report was updated");
            notification.setMessage(saved.getLocation().getName() + ": status → " + saved.getStatus());
            notification.setType(NotificationType.INCIDENT);
            notification.setRelatedId(String.valueOf(saved.getId()));
            notificationRepository.save(notification);
        }

        if (saved.getStatus() == IncidentStatus.RESOLVED) {
            String locationName = saved.getLocation().getName();
            List<TrafficSignal> overridden = signalRepository.findAll().stream()
                    .filter(TrafficSignal::isOverridden)
                    .filter(s -> s.getOverrideReason() != null
                            && locationName != null
                            && s.getOverrideReason().toLowerCase().contains(locationName.toLowerCase()))
                    .toList();

            for (TrafficSignal signal : overridden) {
                signal.setOverridden(false);
                signal.setOverriddenBy(null);
                signal.setOverrideReason(null);
                signal.setCurrentPhase(SignalPhase.GREEN);
                signalRepository.save(signal);
            }
        }

        IncidentResponse response = toResponse(saved);
        realtimeBroadcastService.broadcastIncidentUpdated(response);
        return response;
    }

    public void deleteIncident(Long id) {
        if (!incidentRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Incident not found");
        }
        incidentRepository.deleteById(id);
    }

    private String generateIncidentId() {
        String rand = Long.toString(Math.abs(random.nextLong()), 36).toUpperCase();
        String suffix = rand.length() >= 8 ? rand.substring(0, 8) : rand;
        return "INC-" + System.currentTimeMillis() + "-" + suffix;
    }

    private IncidentResponse toResponse(Incident incident) {
        PersonSummary reportedBy = incident.getReportedBy() != null
                ? new PersonSummary(incident.getReportedBy().getId(), incident.getReportedBy().getName(),
                incident.getReportedBy().getRole().name(), incident.getReportedBy().getBadge())
                : null;
        PersonSummary assignedTo = incident.getAssignedTo() != null
                ? new PersonSummary(incident.getAssignedTo().getId(), incident.getAssignedTo().getName(),
                incident.getAssignedTo().getRole().name(), incident.getAssignedTo().getBadge())
                : null;

        List<IncidentNoteItem> notes = incident.getNotes().stream()
                .map(n -> new IncidentNoteItem(n.getText(), n.getAddedBy() != null ? n.getAddedBy().getName() : null, n.getTimestamp()))
                .toList();
        List<IncidentUpdateItem> updates = incident.getUpdates().stream()
                .map(u -> new IncidentUpdateItem(u.getMessage(), u.getUpdatedBy() != null ? u.getUpdatedBy().getName() : null,
                        u.getStatus(), u.getTimestamp()))
                .toList();

        IncidentResponse.LocationSummary location = new IncidentResponse.LocationSummary(
                incident.getLocation().getName(), incident.getLocation().getRoad(),
                incident.getLocation().getLandmark(), incident.getLocation().getZone(),
                new IncidentResponse.CoordinatesSummary(
                        incident.getLocation().getCoordinates().getLat(),
                        incident.getLocation().getCoordinates().getLng())
        );

        return new IncidentResponse(
                incident.getId(), incident.getIncidentId(), incident.getType().name(), incident.getSeverity().name(),
                incident.getStatus().name(), location,
                incident.getDescription(), reportedBy, assignedTo, incident.getAffectedRoutes(),
                incident.getEstimatedClearTime(), incident.getResolvedAt(), notes, updates,
                incident.getSource().name(), incident.getCreatedAt(), incident.getUpdatedAt()
        );
    }
}