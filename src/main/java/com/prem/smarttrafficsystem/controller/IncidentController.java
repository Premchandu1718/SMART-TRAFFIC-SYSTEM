package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.incident.*;
import com.prem.smarttrafficsystem.security.UserDetailsImpl;
import com.prem.smarttrafficsystem.service.IncidentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {

    private final IncidentService incidentService;

    public IncidentController(IncidentService incidentService) {
        this.incidentService = incidentService;
    }

    @GetMapping
    public ResponseEntity<IncidentPageResponse> getIncidents(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String severity,
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "30") int limit,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(required = false) String zone,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(incidentService.getIncidents(status, severity, type, limit, page, zone, search));
    }

    @GetMapping("/active")
    public ResponseEntity<List<IncidentResponse>> getActiveIncidents() {
        return ResponseEntity.ok(incidentService.getActiveIncidents());
    }

    @PostMapping
    public ResponseEntity<IncidentResponse> createIncident(@RequestBody CreateIncidentRequest request,
                                                              @AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.status(201).body(incidentService.createIncident(request, principal.getUser().getId()));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('POLICE','ADMIN','EMERGENCY_SERVICES')")
    public ResponseEntity<IncidentResponse> updateIncident(@PathVariable Long id,
                                                             @RequestBody UpdateIncidentRequest request) {
        return ResponseEntity.ok(incidentService.updateIncident(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteIncident(@PathVariable Long id) {
        incidentService.deleteIncident(id);
        return ResponseEntity.ok().build();
    }
}
