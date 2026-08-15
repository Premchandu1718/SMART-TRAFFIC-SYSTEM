package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.signal.*;
import com.prem.smarttrafficsystem.security.UserDetailsImpl;
import com.prem.smarttrafficsystem.service.TrafficSignalService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/signals")
public class TrafficSignalController {

    private final TrafficSignalService signalService;

    public TrafficSignalController(TrafficSignalService signalService) {
        this.signalService = signalService;
    }

    @GetMapping
    public ResponseEntity<List<SignalResponse>> getSignals() {
        return ResponseEntity.ok(signalService.getSignals());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SignalResponse> createSignal(@RequestBody SignalRequest request) {
        return ResponseEntity.status(201).body(signalService.createSignal(request));
    }

    @GetMapping("/history")
    @PreAuthorize("hasAnyRole('POLICE','ADMIN')")
    public ResponseEntity<List<OverrideHistoryItem>> getOverrideHistory() {
        return ResponseEntity.ok(signalService.getOverrideHistory());
    }

    @PutMapping("/{id}/override")
    @PreAuthorize("hasAnyRole('POLICE','ADMIN')")
    public ResponseEntity<SignalResponse> overrideSignal(@PathVariable String id,
                                                           @RequestBody OverrideRequest request,
                                                           @AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.ok(signalService.overrideSignal(id, request,
                principal.getUser().getId(), principal.getUser().getName()));
    }

    @PutMapping("/{id}/reset")
    @PreAuthorize("hasAnyRole('POLICE','ADMIN')")
    public ResponseEntity<SignalResponse> resetSignal(@PathVariable String id) {
        return ResponseEntity.ok(signalService.resetSignal(id));
    }

    @PostMapping("/emergency-corridor")
    @PreAuthorize("hasAnyRole('POLICE','ADMIN','EMERGENCY_SERVICES')")
    public ResponseEntity<Map<String, Object>> emergencyCorridor(@RequestBody EmergencyCorridorRequest request,
                                                                   @AuthenticationPrincipal UserDetailsImpl principal) {
        String message = signalService.emergencyCorridor(request, principal.getUser().getId(), principal.getUser().getName());
        return ResponseEntity.ok(Map.of("success", true, "message", message, "duration", request.getDuration()));
    }
}
