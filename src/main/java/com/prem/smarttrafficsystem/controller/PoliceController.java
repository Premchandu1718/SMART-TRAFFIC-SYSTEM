package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.alert.AlertRequest;
import com.prem.smarttrafficsystem.dto.alert.AlertResponse;
import com.prem.smarttrafficsystem.dto.police.*;
import com.prem.smarttrafficsystem.security.UserDetailsImpl;
import com.prem.smarttrafficsystem.service.AlertService;
import com.prem.smarttrafficsystem.service.PoliceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/police")
@PreAuthorize("hasAnyRole('POLICE','ADMIN')")
public class PoliceController {

    private final PoliceService policeService;
    private final AlertService alertService;

    public PoliceController(PoliceService policeService, AlertService alertService) {
        this.policeService = policeService;
        this.alertService = alertService;
    }

    @GetMapping("/overview")
    public ResponseEntity<PoliceOverviewResponse> getOverview() {
        return ResponseEntity.ok(policeService.getOverview());
    }

    @GetMapping("/officers")
    public ResponseEntity<List<OfficerResponse>> getOfficers() {
        return ResponseEntity.ok(policeService.getOfficers());
    }

    @PostMapping("/officers")
    public ResponseEntity<OfficerResponse> createOfficer(@RequestBody OfficerRequest request) {
        return ResponseEntity.status(201).body(policeService.createOfficer(request));
    }

    @PutMapping("/officers/{id}")
    public ResponseEntity<OfficerResponse> updateOfficer(@PathVariable Long id, @RequestBody OfficerRequest request) {
        return ResponseEntity.ok(policeService.updateOfficer(id, request));
    }

    @PostMapping("/assign")
    public ResponseEntity<Void> assignOfficer(@RequestBody AssignOfficerRequest request) {
        policeService.assignOfficer(request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/alerts")
    public ResponseEntity<AlertResponse> broadcastAlert(@RequestBody AlertRequest request,
                                                          @AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.status(201).body(alertService.createAlert(request, principal.getUser().getId()));
    }

    @GetMapping("/alerts")
    public ResponseEntity<List<AlertResponse>> getAlerts() {
        return ResponseEntity.ok(alertService.getAllAlerts());
    }
}
