package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.alert.AlertRequest;
import com.prem.smarttrafficsystem.dto.alert.AlertResponse;
import com.prem.smarttrafficsystem.security.UserDetailsImpl;
import com.prem.smarttrafficsystem.service.AlertService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alert")
public class AlertController {

    private final AlertService alertService;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    @GetMapping("/active")
    public ResponseEntity<List<AlertResponse>> getActiveAlerts() {
        return ResponseEntity.ok(alertService.getActiveAlerts());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('POLICE','ADMIN')")
    public ResponseEntity<List<AlertResponse>> getAllAlerts() {
        return ResponseEntity.ok(alertService.getAllAlerts());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('POLICE','ADMIN')")
    public ResponseEntity<AlertResponse> createAlert(@RequestBody AlertRequest request,
                                                       @AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.status(201).body(alertService.createAlert(request, principal.getUser().getId()));
    }

    @PutMapping("/{id}/dismiss")
    public ResponseEntity<Void> dismissAlert(@PathVariable Long id,
                                               @AuthenticationPrincipal UserDetailsImpl principal) {
        alertService.dismissAlert(id, principal.getUser().getId());
        return ResponseEntity.ok().build();
    }
}
