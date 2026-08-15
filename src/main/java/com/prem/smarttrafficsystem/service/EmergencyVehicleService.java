package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.emergency.*;
import com.prem.smarttrafficsystem.dto.realtime.VehicleLocationUpdate;
import com.prem.smarttrafficsystem.entity.*;
import com.prem.smarttrafficsystem.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class EmergencyVehicleService {

    private final EmergencyVehicleRepository vehicleRepository;
    private final IncidentRepository incidentRepository;
    private final HospitalRepository hospitalRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final TrafficSignalRepository signalRepository;
    private final RealtimeBroadcastService realtimeBroadcastService;

    public EmergencyVehicleService(EmergencyVehicleRepository vehicleRepository,
                                   IncidentRepository incidentRepository,
                                   HospitalRepository hospitalRepository,
                                   UserRepository userRepository,
                                   NotificationRepository notificationRepository,
                                   TrafficSignalRepository signalRepository,
                                   RealtimeBroadcastService realtimeBroadcastService) {
        this.vehicleRepository = vehicleRepository;
        this.incidentRepository = incidentRepository;
        this.hospitalRepository = hospitalRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.signalRepository = signalRepository;
        this.realtimeBroadcastService = realtimeBroadcastService;
    }

    public List<EmergencyVehicleResponse> getVehicles() {
        return vehicleRepository.findAll().stream()
                .sorted((a, b) -> {
                    int statusCmp = a.getStatus().name().compareTo(b.getStatus().name());
                    return statusCmp != 0 ? statusCmp : a.getCallSign().compareTo(b.getCallSign());
                })
                .map(this::toResponse)
                .toList();
    }

    public EmergencyVehicleResponse addVehicle(EmergencyVehicleRequest request) {
        EmergencyVehicle vehicle = new EmergencyVehicle();
        applyRequest(vehicle, request);
        return toResponse(vehicleRepository.save(vehicle));
    }

    public EmergencyVehicleResponse updateVehicle(Long id, EmergencyVehicleRequest request) {
        EmergencyVehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found"));
        applyRequest(vehicle, request);
        return toResponse(vehicleRepository.save(vehicle));
    }

    public DispatchResponse dispatch(DispatchRequest request, Long currentUserId) {
        Incident incident = incidentRepository.findById(request.getIncidentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Incident not found"));
        EmergencyVehicle vehicle = vehicleRepository.findByVehicleId(request.getVehicleId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found"));

        if (vehicle.getStatus() != EmergencyVehicleStatus.AVAILABLE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Vehicle " + request.getVehicleId() + " is not available (status: " + vehicle.getStatus() + ")");
        }

        vehicle.setStatus(EmergencyVehicleStatus.DISPATCHED);
        Destination destination = new Destination();
        destination.setCoordinates(new Coordinates(
                incident.getLocation().getCoordinates().getLat(), incident.getLocation().getCoordinates().getLng()));
        destination.setAddress(incident.getLocation().getName());
        destination.setIncident(incident);
        vehicle.setDestination(destination);
        vehicleRepository.save(vehicle);

        boolean advanceable = List.of(IncidentStatus.REPORTED, IncidentStatus.TRIAGED, IncidentStatus.ASSIGNED)
                .contains(incident.getStatus());
        if (advanceable) {
            incident.setStatus(IncidentStatus.RESPONDING);
        }

        int eta = request.getEta() != null ? request.getEta() : 8;

        EmergencyVehicleDispatch dispatchRecord = new EmergencyVehicleDispatch();
        dispatchRecord.setVehicleId(request.getVehicleId());
        dispatchRecord.setType(vehicle.getType().name());
        dispatchRecord.setEta(eta);
        dispatchRecord.setDispatchedAt(LocalDateTime.now());
        incident.getEmergencyVehicles().add(dispatchRecord);

        IncidentUpdate update = new IncidentUpdate();
        update.setMessage(vehicle.getCallSign() + " (" + vehicle.getType() + ") dispatched — ETA " + eta + " min");
        update.setStatus(advanceable ? "RESPONDING" : incident.getStatus().name());
        update.setTimestamp(LocalDateTime.now());
        update.setIncident(incident);
        incident.getUpdates().add(update);

        incidentRepository.save(incident);

        List<User> policeAndAdmin = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.POLICE || u.getRole() == Role.ADMIN)
                .toList();
        for (User target : policeAndAdmin) {
            Notification notification = new Notification();
            notification.setUser(target);
            notification.setTitle("🚑 " + vehicle.getCallSign() + " Dispatched");
            notification.setMessage("To " + incident.getLocation().getName() + " — ETA " + eta + " min");
            notification.setType(NotificationType.EMERGENCY);
            notification.setRelatedId(String.valueOf(incident.getId()));
            notificationRepository.save(notification);
        }

        EmergencyVehicleResponse vehicleResponse = toResponse(vehicle);
        realtimeBroadcastService.broadcastVehicleDispatched(vehicleResponse);
        return new DispatchResponse(vehicleResponse, incident.getId(), incident.getStatus().name());
    }

    public EmergencyVehicleResponse activateGreenCorridor(GreenCorridorRequest request, Long currentUserId) {
        EmergencyVehicle vehicle = vehicleRepository.findByVehicleId(request.getVehicleId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found"));
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        vehicle.setStatus(EmergencyVehicleStatus.EN_ROUTE);

        Destination destination = new Destination();
        destination.setCoordinates(new Coordinates(request.getDestinationLat(), request.getDestinationLng()));
        destination.setAddress(request.getDestinationAddress());
        if (request.getIncidentId() != null) {
            incidentRepository.findById(request.getIncidentId()).ifPresent(destination::setIncident);
        }
        vehicle.setDestination(destination);

        GreenCorridorStatus corridor = new GreenCorridorStatus();
        corridor.setActive(true);
        corridor.setActivatedAt(LocalDateTime.now());
        corridor.setEstimatedArrival(LocalDateTime.now().plusMinutes(10));
        vehicle.setGreenCorridor(corridor);

        vehicle.getCorridorRoute().clear();
        List<String> signalIds = new ArrayList<>();
        if (request.getRoute() != null) {
            for (RoutePointRequest point : request.getRoute()) {
                vehicle.getCorridorRoute().add(new Coordinates(point.getLat(), point.getLng()));
                if (point.getSignalId() != null && !point.getSignalId().isBlank()) {
                    signalIds.add(point.getSignalId());
                }
            }
        }

        EmergencyVehicle saved = vehicleRepository.save(vehicle);

        for (String signalId : signalIds) {
            signalRepository.findBySignalId(signalId).ifPresent(signal -> {
                signal.setCurrentPhase(SignalPhase.GREEN);
                signal.setOverridden(true);
                signal.setOverriddenBy(user);
                signal.setOverrideReason("Green corridor for " + saved.getCallSign());
                signal.setOverrideAt(LocalDateTime.now());
                signalRepository.save(signal);
            });
        }

        List<User> transportUsers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.TRANSPORT_AGENCY)
                .toList();
        for (User target : transportUsers) {
            Notification notification = new Notification();
            notification.setUser(target);
            notification.setTitle("🟢 Green Corridor Active");
            notification.setMessage(saved.getCallSign() + " en route — expect signal overrides on corridor");
            notification.setType(NotificationType.EMERGENCY);
            notification.setRelatedId(saved.getVehicleId());
            notificationRepository.save(notification);
        }

        EmergencyVehicleResponse response = toResponse(saved);
        realtimeBroadcastService.broadcastGreenCorridor(response);
        return response;
    }

    public void deactivateGreenCorridor(String vehicleId) {
        EmergencyVehicle vehicle = vehicleRepository.findByVehicleId(vehicleId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found"));

        vehicle.getGreenCorridor().setActive(false);
        vehicle.setStatus(EmergencyVehicleStatus.AVAILABLE);
        vehicleRepository.save(vehicle);

        String callSign = vehicle.getCallSign();
        List<TrafficSignal> overridden = signalRepository.findAll().stream()
                .filter(s -> s.getOverrideReason() != null && callSign != null
                        && s.getOverrideReason().toLowerCase().contains(callSign.toLowerCase()))
                .toList();

        for (TrafficSignal signal : overridden) {
            signal.setOverridden(false);
            signal.setOverriddenBy(null);
            signal.setOverrideReason(null);
            signal.setCurrentPhase(SignalPhase.GREEN);
            signalRepository.save(signal);
        }
    }

    public void updateVehicleLocation(UpdateVehicleLocationRequest request) {
        EmergencyVehicle vehicle = vehicleRepository.findByVehicleId(request.getVehicleId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Vehicle not found"));

        vehicle.setCurrentLocation(new Coordinates(request.getLat(), request.getLng()));
        vehicle.setCurrentLocationUpdatedAt(LocalDateTime.now());
        vehicle.setSpeed(request.getSpeed() != null ? request.getSpeed() : 0.0);
        vehicle.setHeading(request.getHeading() != null ? request.getHeading() : 0.0);
        if (request.getStatus() != null) {
            vehicle.setStatus(EmergencyVehicleStatus.valueOf(request.getStatus().toUpperCase()));
        }

        EmergencyVehicle saved = vehicleRepository.save(vehicle);
        realtimeBroadcastService.broadcastVehicleLocation(new VehicleLocationUpdate(
                saved.getVehicleId(), saved.getCurrentLocation().getLat(), saved.getCurrentLocation().getLng(),
                saved.getSpeed(), saved.getHeading(), saved.getStatus().name()
        ));
    }

    public List<HospitalResponse> getHospitals() {
        return hospitalRepository.findAll().stream()
                .sorted((a, b) -> a.getName().compareTo(b.getName()))
                .map(h -> new HospitalResponse(
                        h.getId(), h.getName(), h.getAddress(),
                        h.getCoordinates().getLat(), h.getCoordinates().getLng(), h.getPhone(),
                        h.getErStatus().name(), h.getAvailableBeds(), h.isTraumaCapability(),
                        h.getSpecialties(), h.getDistance()
                ))
                .toList();
    }

    private void applyRequest(EmergencyVehicle vehicle, EmergencyVehicleRequest request) {
        if (request.getVehicleId() != null) vehicle.setVehicleId(request.getVehicleId());
        if (request.getCallSign() != null) vehicle.setCallSign(request.getCallSign());
        if (request.getType() != null) vehicle.setType(EmergencyVehicleType.valueOf(request.getType().toUpperCase()));
        if (request.getRegistrationPlate() != null) vehicle.setRegistrationPlate(request.getRegistrationPlate());
        if (request.getMake() != null) vehicle.setMake(request.getMake());
        if (request.getModel() != null) vehicle.setModel(request.getModel());
        if (request.getStatus() != null) vehicle.setStatus(EmergencyVehicleStatus.valueOf(request.getStatus().toUpperCase()));
        if (request.getAssignedToId() != null) {
            User assignee = userRepository.findById(request.getAssignedToId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Assignee not found"));
            vehicle.setAssignedTo(assignee);
        }
    }

    private EmergencyVehicleResponse toResponse(EmergencyVehicle vehicle) {
        AssigneeSummary assignee = vehicle.getAssignedTo() != null
                ? new AssigneeSummary(vehicle.getAssignedTo().getId(), vehicle.getAssignedTo().getName())
                : null;

        DestinationInfo destination = null;
        if (vehicle.getDestination() != null) {
            destination = new DestinationInfo(
                    vehicle.getDestination().getCoordinates().getLat(),
                    vehicle.getDestination().getCoordinates().getLng(),
                    vehicle.getDestination().getAddress(),
                    vehicle.getDestination().getIncident() != null ? vehicle.getDestination().getIncident().getId() : null
            );
        }

        return new EmergencyVehicleResponse(
                vehicle.getId(), vehicle.getVehicleId(), vehicle.getCallSign(), vehicle.getType().name(),
                vehicle.getRegistrationPlate(), vehicle.getMake(), vehicle.getModel(), vehicle.getStatus().name(),
                assignee, vehicle.getCurrentLocation().getLat(), vehicle.getCurrentLocation().getLng(),
                vehicle.getCurrentAddress(), destination,
                vehicle.getGreenCorridor().isActive(), vehicle.getGreenCorridor().getActivatedAt(),
                vehicle.getGreenCorridor().getEstimatedArrival(),
                vehicle.getSpeed(), vehicle.getHeading(), vehicle.getCreatedAt(), vehicle.getUpdatedAt()
        );
    }
}