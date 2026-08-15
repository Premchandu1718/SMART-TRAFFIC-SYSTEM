package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.police.*;
import com.prem.smarttrafficsystem.entity.*;
import com.prem.smarttrafficsystem.repository.IncidentRepository;
import com.prem.smarttrafficsystem.repository.NotificationRepository;
import com.prem.smarttrafficsystem.repository.OfficerProfileRepository;
import com.prem.smarttrafficsystem.repository.TrafficSignalRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
public class PoliceService {

    private final OfficerProfileRepository officerRepository;
    private final IncidentRepository incidentRepository;
    private final TrafficSignalRepository signalRepository;
    private final NotificationRepository notificationRepository;

    private static final Set<IncidentStatus> ACTIVE_STATUSES = Set.of(
            IncidentStatus.REPORTED, IncidentStatus.TRIAGED, IncidentStatus.ASSIGNED,
            IncidentStatus.RESPONDING, IncidentStatus.ON_SCENE, IncidentStatus.RESOLVING
    );

    private static final Set<OfficerStatus> ON_DUTY_STATUSES = Set.of(
            OfficerStatus.AVAILABLE, OfficerStatus.RESPONDING, OfficerStatus.ON_SCENE
    );

    public PoliceService(OfficerProfileRepository officerRepository, IncidentRepository incidentRepository,
                          TrafficSignalRepository signalRepository, NotificationRepository notificationRepository) {
        this.officerRepository = officerRepository;
        this.incidentRepository = incidentRepository;
        this.signalRepository = signalRepository;
        this.notificationRepository = notificationRepository;
    }

    public PoliceOverviewResponse getOverview() {
        List<Incident> incidents = incidentRepository.findAll();
        LocalDateTime todayStart = LocalDate.now().atStartOfDay();

        long activeIncidents = incidents.stream().filter(i -> ACTIVE_STATUSES.contains(i.getStatus())).count();
        long resolvedToday = incidents.stream()
                .filter(i -> i.getStatus() == IncidentStatus.RESOLVED
                        && i.getResolvedAt() != null && !i.getResolvedAt().isBefore(todayStart))
                .count();

        List<OfficerProfile> officers = officerRepository.findAll();
        long officersOnDuty = officers.stream().filter(o -> ON_DUTY_STATUSES.contains(o.getStatus())).count();

        long signalsOverridden = signalRepository.findAll().stream().filter(TrafficSignal::isOverridden).count();

        return new PoliceOverviewResponse(activeIncidents, resolvedToday, officersOnDuty, officers.size(), signalsOverridden);
    }

    public List<OfficerResponse> getOfficers() {
        return officerRepository.findAll().stream()
                .sorted((a, b) -> a.getName().compareTo(b.getName()))
                .map(this::toResponse)
                .toList();
    }

    public OfficerResponse createOfficer(OfficerRequest request) {
        OfficerProfile officer = new OfficerProfile();
        applyRequest(officer, request);
        return toResponse(officerRepository.save(officer));
    }

    public OfficerResponse updateOfficer(Long id, OfficerRequest request) {
        OfficerProfile officer = officerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Officer not found"));
        applyRequest(officer, request);
        return toResponse(officerRepository.save(officer));
    }

    public void assignOfficer(AssignOfficerRequest request) {
        Incident incident = incidentRepository.findById(request.getIncidentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Incident not found"));
        OfficerProfile officer = officerRepository.findById(request.getOfficerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Officer not found"));

        if (officer.getStatus() != OfficerStatus.AVAILABLE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Officer is not available");
        }

        officer.setAssignedIncident(incident);
        officer.setStatus(OfficerStatus.RESPONDING);
        officerRepository.save(officer);

        if (incident.getStatus() == IncidentStatus.REPORTED || incident.getStatus() == IncidentStatus.TRIAGED) {
            incident.setStatus(IncidentStatus.ASSIGNED);
        }

        IncidentUpdate update = new IncidentUpdate();
        update.setMessage("Officer " + officer.getName() + " (Badge " + officer.getBadge() + ") assigned");
        update.setStatus(incident.getStatus().name());
        update.setTimestamp(LocalDateTime.now());
        update.setIncident(incident);
        incident.getUpdates().add(update);

        incidentRepository.save(incident);

        if (incident.getReportedBy() != null) {
            Notification notification = new Notification();
            notification.setUser(incident.getReportedBy());
            notification.setTitle("Officer assigned to your report");
            notification.setMessage(officer.getName() + " is responding to " + incident.getLocation().getName());
            notification.setType(NotificationType.INCIDENT);
            notification.setRelatedId(String.valueOf(incident.getId()));
            notificationRepository.save(notification);
        }
    }

    private void applyRequest(OfficerProfile officer, OfficerRequest request) {
        if (request.getBadge() != null) officer.setBadge(request.getBadge());
        if (request.getName() != null) officer.setName(request.getName());
        if (request.getRank() != null) officer.setRank(request.getRank());
        if (request.getPhone() != null) officer.setPhone(request.getPhone());
        if (request.getEmail() != null) officer.setEmail(request.getEmail());
        if (request.getZone() != null) officer.setZone(request.getZone());
        if (request.getShift() != null) officer.setShift(request.getShift());
        if (request.getStatus() != null) officer.setStatus(OfficerStatus.valueOf(request.getStatus().toUpperCase()));
    }

    private OfficerResponse toResponse(OfficerProfile officer) {
        return new OfficerResponse(
                officer.getId(), officer.getBadge(), officer.getName(), officer.getRank(),
                officer.getPhone(), officer.getEmail(), officer.getZone(), officer.getStatus().name(),
                officer.getCurrentLocation().getLat(), officer.getCurrentLocation().getLng(), officer.getShift(),
                officer.getAssignedIncident() != null ? officer.getAssignedIncident().getId() : null
        );
    }
}
