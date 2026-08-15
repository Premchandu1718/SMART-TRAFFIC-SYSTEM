package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.alert.AlertResponse;
import com.prem.smarttrafficsystem.dto.incident.IncidentResponse;
import com.prem.smarttrafficsystem.dto.notification.MyNotificationsResponse;
import com.prem.smarttrafficsystem.security.UserDetailsImpl;
import com.prem.smarttrafficsystem.service.AlertService;
import com.prem.smarttrafficsystem.service.IncidentService;
import com.prem.smarttrafficsystem.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// Mirrors the original Express app's /api/citizen router — a citizen's own view
// of alerts, notifications, and incidents.
@RestController
@RequestMapping("/api/citizen")
public class CitizenController {

    private final AlertService alertService;
    private final NotificationService notificationService;
    private final IncidentService incidentService;

    public CitizenController(AlertService alertService, NotificationService notificationService,
                              IncidentService incidentService) {
        this.alertService = alertService;
        this.notificationService = notificationService;
        this.incidentService = incidentService;
    }

    @GetMapping("/alerts")
    public ResponseEntity<List<AlertResponse>> getAlerts() {
        return ResponseEntity.ok(alertService.getActiveAlerts());
    }

    @GetMapping("/notifications")
    public ResponseEntity<MyNotificationsResponse> getNotifications(@AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.ok(notificationService.getMyNotifications(principal.getUser().getId()));
    }

    @PutMapping("/notifications/read")
    public ResponseEntity<Void> markNotificationsRead(@AuthenticationPrincipal UserDetailsImpl principal) {
        notificationService.markAllRead(principal.getUser().getId());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/nearby-incidents")
    public ResponseEntity<List<IncidentResponse>> getNearbyIncidents() {
        return ResponseEntity.ok(incidentService.getNearbyIncidents());
    }

    @GetMapping("/my-incidents")
    public ResponseEntity<List<IncidentResponse>> getMyIncidents(@AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.ok(incidentService.getMyIncidents(principal.getUser().getId()));
    }
}
