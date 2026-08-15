package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.alert.AlertRequest;
import com.prem.smarttrafficsystem.dto.alert.AlertResponse;
import com.prem.smarttrafficsystem.dto.alert.CreatorSummary;
import com.prem.smarttrafficsystem.entity.*;
import com.prem.smarttrafficsystem.repository.AlertRepository;
import com.prem.smarttrafficsystem.repository.NotificationRepository;
import com.prem.smarttrafficsystem.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class AlertService {

    private final AlertRepository alertRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final RealtimeBroadcastService realtimeBroadcastService;

    public AlertService(AlertRepository alertRepository, UserRepository userRepository,
                        NotificationRepository notificationRepository,
                        RealtimeBroadcastService realtimeBroadcastService) {
        this.alertRepository = alertRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.realtimeBroadcastService = realtimeBroadcastService;
    }

    public List<AlertResponse> getActiveAlerts() {
        LocalDateTime now = LocalDateTime.now();
        return alertRepository.findByIsActiveTrue().stream()
                .filter(a -> a.getExpiresAt() == null || a.getExpiresAt().isAfter(now))
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(50)
                .map(this::toResponse)
                .toList();
    }

    public List<AlertResponse> getAllAlerts() {
        return alertRepository.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(50)
                .map(this::toResponse)
                .toList();
    }

    public AlertResponse createAlert(AlertRequest request, Long currentUserId) {
        if (request.getTitle() == null || request.getTitle().isBlank()
                || request.getMessage() == null || request.getMessage().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "title and message are required");
        }

        User creator = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        Alert alert = new Alert();
        alert.setTitle(request.getTitle());
        alert.setMessage(request.getMessage());
        alert.setSeverity(request.getSeverity() != null
                ? AlertSeverity.valueOf(request.getSeverity().toUpperCase()) : AlertSeverity.INFO);

        List<String> roles = request.getTargetRoles() != null && !request.getTargetRoles().isEmpty()
                ? request.getTargetRoles() : List.of("ALL");
        alert.setTargetRoles(roles.stream().map(r -> AlertTargetRole.valueOf(r.toUpperCase())).toList());

        alert.setTargetZone(request.getTargetZone());
        alert.setCreatedBy(creator);
        alert.setExpiresAt(request.getExpiresAt());

        Alert saved = alertRepository.save(alert);

        boolean targetsAll = roles.stream().anyMatch(r -> r.equalsIgnoreCase("all"));
        List<User> targetUsers = targetsAll
                ? userRepository.findAll()
                : userRepository.findAll().stream()
                .filter(u -> roles.stream().anyMatch(r -> r.equalsIgnoreCase(u.getRole().name())))
                .toList();

        for (User target : targetUsers) {
            Notification notification = new Notification();
            notification.setUser(target);
            notification.setTitle(saved.getTitle());
            notification.setMessage(saved.getMessage());
            notification.setType(NotificationType.ALERT);
            notification.setRelatedId(String.valueOf(saved.getId()));
            notificationRepository.save(notification);
        }

        AlertResponse response = toResponse(saved);
        realtimeBroadcastService.broadcastAlertNew(response);
        return response;
    }

    public void dismissAlert(Long alertId, Long currentUserId) {
        Alert alert = alertRepository.findById(alertId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Alert not found"));
        User user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        boolean alreadyDismissed = alert.getReadBy().stream().anyMatch(u -> u.getId().equals(currentUserId));
        if (!alreadyDismissed) {
            alert.getReadBy().add(user);
            alertRepository.save(alert);
        }
    }

    private AlertResponse toResponse(Alert alert) {
        CreatorSummary creator = alert.getCreatedBy() != null
                ? new CreatorSummary(alert.getCreatedBy().getId(), alert.getCreatedBy().getName(), alert.getCreatedBy().getRole().name())
                : null;

        List<String> roles = new ArrayList<>();
        alert.getTargetRoles().forEach(r -> roles.add(r.name()));

        return new AlertResponse(
                alert.getId(), alert.getTitle(), alert.getMessage(), alert.getSeverity().name(),
                roles, alert.getTargetZone(), creator, alert.isActive(), alert.getExpiresAt(), alert.getCreatedAt()
        );
    }
}