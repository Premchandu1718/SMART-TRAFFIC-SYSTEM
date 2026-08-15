package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.transport.TransportOverviewResponse;
import com.prem.smarttrafficsystem.service.TransportService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/transport")
@PreAuthorize("hasAnyRole('TRANSPORT_AGENCY','ADMIN')")
public class TransportController {

    private final TransportService transportService;

    public TransportController(TransportService transportService) {
        this.transportService = transportService;
    }

    @GetMapping("/overview")
    public ResponseEntity<TransportOverviewResponse> getOverview() {
        return ResponseEntity.ok(transportService.getOverview());
    }
}
