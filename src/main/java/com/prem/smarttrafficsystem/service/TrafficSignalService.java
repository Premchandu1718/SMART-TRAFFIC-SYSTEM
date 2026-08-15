package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.signal.*;
import com.prem.smarttrafficsystem.entity.*;
import com.prem.smarttrafficsystem.repository.NotificationRepository;
import com.prem.smarttrafficsystem.repository.TrafficSignalRepository;
import com.prem.smarttrafficsystem.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class TrafficSignalService {

    private final TrafficSignalRepository signalRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final TaskScheduler taskScheduler;
    private final RealtimeBroadcastService realtimeBroadcastService;

    public TrafficSignalService(TrafficSignalRepository signalRepository,
                                UserRepository userRepository,
                                NotificationRepository notificationRepository,
                                TaskScheduler taskScheduler,
                                RealtimeBroadcastService realtimeBroadcastService) {
        this.signalRepository = signalRepository;
        this.realtimeBroadcastService = realtimeBroadcastService;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.taskScheduler = taskScheduler;
    }

    public List<SignalResponse> getSignals() {
        return signalRepository.findAll().stream()
                .sorted((a, b) -> a.getName().compareTo(b.getName()))
                .map(this::toResponse)
                .toList();
    }

    public SignalResponse createSignal(SignalRequest request) {
        TrafficSignal signal = new TrafficSignal();
        signal.setSignalId(request.getSignalId());
        signal.setName(request.getName());

        SignalLocation location = new SignalLocation();
        location.setRoad(request.getRoad());
        location.setJunction(request.getJunction());
        if (request.getLat() != null || request.getLng() != null) {
            location.setCoordinates(new Coordinates(request.getLat(), request.getLng()));
        }
        signal.setLocation(location);

        if (request.getCurrentPhase() != null) {
            signal.setCurrentPhase(SignalPhase.valueOf(request.getCurrentPhase().toUpperCase()));
        }

        SignalCycle cycle = new SignalCycle();
        if (request.getGreen() != null) cycle.setGreen(request.getGreen());
        if (request.getYellow() != null) cycle.setYellow(request.getYellow());
        if (request.getRed() != null) cycle.setRed(request.getRed());
        signal.setCycle(cycle);

        if (request.getIsAdaptive() != null) signal.setAdaptive(request.getIsAdaptive());
        if (request.getStatus() != null) signal.setStatus(SignalStatus.valueOf(request.getStatus().toUpperCase()));

        return toResponse(signalRepository.save(signal));
    }

    public SignalResponse overrideSignal(String identifier, OverrideRequest request, Long currentUserId, String currentUserName) {
        if (!List.of("red", "green", "yellow").contains(request.getPhase().toLowerCase())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "phase must be red | green | yellow");
        }

        TrafficSignal signal = findByIdentifier(identifier);
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        String reason = request.getReason() != null ? request.getReason() : "Manual override";
        int duration = request.getDuration() != null ? request.getDuration() : 120;

        signal.setCurrentPhase(SignalPhase.valueOf(request.getPhase().toUpperCase()));
        signal.setOverridden(true);
        signal.setOverriddenBy(user);
        signal.setOverrideReason(reason);
        signal.setOverrideAt(LocalDateTime.now());

        OverrideHistory history = new OverrideHistory();
        history.setPhase(SignalPhase.valueOf(request.getPhase().toUpperCase()));
        history.setBy(currentUserName);
        history.setReason(reason);
        history.setAt(LocalDateTime.now());
        history.setUntil(LocalDateTime.now().plusSeconds(duration));
        history.setSignal(signal);
        signal.getOverrideHistory().add(history);

        TrafficSignal saved = signalRepository.save(signal);

        if (duration > 0 && duration < 3600) {
            Long signalDbId = saved.getId();
            taskScheduler.schedule(() -> autoResetSignal(signalDbId), Instant.now().plusSeconds(duration));
        }

        SignalResponse response = toResponse(saved);
        realtimeBroadcastService.broadcastSignalOverride(response);
        return response;
    }

    public SignalResponse resetSignal(String identifier) {
        TrafficSignal signal = findByIdentifier(identifier);
        signal.setOverridden(false);
        signal.setOverriddenBy(null);
        signal.setOverrideReason(null);
        signal.setCurrentPhase(SignalPhase.GREEN);
        SignalResponse response = toResponse(signalRepository.save(signal));
        realtimeBroadcastService.broadcastSignalOverride(response);
        return response;
    }

    public String emergencyCorridor(EmergencyCorridorRequest request, Long currentUserId, String currentUserName) {
        if (request.getSignalIds() == null || request.getSignalIds().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "signalIds array required");
        }

        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        String reason = request.getReason() != null ? request.getReason() : "Emergency corridor active";
        int duration = request.getDuration() != null ? request.getDuration() : 600;

        List<Long> affectedIds = new ArrayList<>();
        for (String idOrSignalId : request.getSignalIds()) {
            TrafficSignal signal = findByIdentifier(idOrSignalId);
            signal.setCurrentPhase(SignalPhase.GREEN);
            signal.setOverridden(true);
            signal.setOverriddenBy(user);
            signal.setOverrideReason(reason);
            signal.setOverrideAt(LocalDateTime.now());

            OverrideHistory history = new OverrideHistory();
            history.setPhase(SignalPhase.GREEN);
            history.setBy(currentUserName);
            history.setReason(reason);
            history.setAt(LocalDateTime.now());
            history.setSignal(signal);
            signal.getOverrideHistory().add(history);

            TrafficSignal saved = signalRepository.save(signal);
            affectedIds.add(saved.getId());
        }

        List<User> policeAndAdmin = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.POLICE || u.getRole() == Role.ADMIN)
                .toList();

        for (User target : policeAndAdmin) {
            Notification notification = new Notification();
            notification.setUser(target);
            notification.setTitle("🟢 Emergency Corridor Activated");
            notification.setMessage(request.getSignalIds().size() + " signals set to GREEN by " + currentUserName);
            notification.setType(NotificationType.EMERGENCY);
            notification.setRelatedId(request.getVehicleId() != null ? request.getVehicleId() : String.valueOf(currentUserId));
            notificationRepository.save(notification);
        }

        if (duration > 0 && duration < 7200) {
            taskScheduler.schedule(() -> autoDeactivateCorridor(affectedIds), Instant.now().plusSeconds(duration));
        }

        return request.getSignalIds().size() + " signals set to green for corridor";
    }

    public List<OverrideHistoryItem> getOverrideHistory() {
        List<OverrideHistoryItem> history = new ArrayList<>();

        signalRepository.findAll().stream()
                .filter(s -> !s.getOverrideHistory().isEmpty())
                .sorted((a, b) -> b.getUpdatedAt().compareTo(a.getUpdatedAt()))
                .limit(20)
                .forEach(s -> {
                    List<OverrideHistory> recent = s.getOverrideHistory();
                    int fromIndex = Math.max(0, recent.size() - 5);
                    recent.subList(fromIndex, recent.size()).forEach(h ->
                            history.add(new OverrideHistoryItem(
                                    s.getSignalId(), s.getName(), h.getPhase().name(),
                                    h.getBy(), h.getReason(), h.getAt(), h.getUntil()
                            ))
                    );
                });

        return history.stream()
                .sorted((a, b) -> b.getAt().compareTo(a.getAt()))
                .limit(50)
                .toList();
    }

    private void autoResetSignal(Long signalDbId) {
        signalRepository.findById(signalDbId).ifPresent(signal -> {
            signal.setOverridden(false);
            signal.setOverriddenBy(null);
            signal.setOverrideReason(null);
            signal.setCurrentPhase(SignalPhase.GREEN);
            SignalResponse response = toResponse(signalRepository.save(signal));
            realtimeBroadcastService.broadcastSignalOverride(response);
        });
    }

    private void autoDeactivateCorridor(List<Long> signalIds) {
        for (Long id : signalIds) {
            signalRepository.findById(id).ifPresent(signal -> {
                signal.setOverridden(false);
                signal.setOverriddenBy(null);
                signal.setOverrideReason(null);
                signal.setCurrentPhase(SignalPhase.GREEN);
                SignalResponse response = toResponse(signalRepository.save(signal));
                realtimeBroadcastService.broadcastSignalOverride(response);
            });
        }
    }

    private TrafficSignal findByIdentifier(String identifier) {
        try {
            Long id = Long.parseLong(identifier);
            return signalRepository.findById(id)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Signal not found"));
        } catch (NumberFormatException e) {
            return signalRepository.findBySignalId(identifier)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Signal not found"));
        }
    }

    private SignalResponse toResponse(TrafficSignal signal) {
        OverriddenBySummary overriddenBy = signal.getOverriddenBy() != null
                ? new OverriddenBySummary(signal.getOverriddenBy().getId(), signal.getOverriddenBy().getName(),
                signal.getOverriddenBy().getRole().name())
                : null;

        return new SignalResponse(
                signal.getId(), signal.getSignalId(), signal.getName(),
                signal.getLocation().getRoad(), signal.getLocation().getJunction(),
                signal.getLocation().getCoordinates().getLat(), signal.getLocation().getCoordinates().getLng(),
                signal.getCurrentPhase().name(), signal.isOverridden(), overriddenBy,
                signal.getOverrideReason(), signal.getOverrideAt(),
                signal.getCycle().getGreen(), signal.getCycle().getYellow(), signal.getCycle().getRed(),
                signal.isAdaptive(), signal.getStatus().name(),
                signal.getCreatedAt(), signal.getUpdatedAt()
        );
    }
}