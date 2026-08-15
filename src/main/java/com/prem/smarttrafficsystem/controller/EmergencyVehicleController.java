package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.emergency.*;
import com.prem.smarttrafficsystem.security.UserDetailsImpl;
import com.prem.smarttrafficsystem.service.EmergencyVehicleService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/emergency")
public class EmergencyVehicleController {

    private final EmergencyVehicleService emergencyVehicleService;

    public EmergencyVehicleController(EmergencyVehicleService emergencyVehicleService) {
        this.emergencyVehicleService = emergencyVehicleService;
    }

    @GetMapping("/vehicles")
    @PreAuthorize("hasAnyRole('EMERGENCY_SERVICES','ADMIN','POLICE')")
    public ResponseEntity<List<EmergencyVehicleResponse>> getVehicles() {
        return ResponseEntity.ok(emergencyVehicleService.getVehicles());
    }

    @PostMapping("/vehicles")
    @PreAuthorize("hasAnyRole('EMERGENCY_SERVICES','ADMIN')")
    public ResponseEntity<EmergencyVehicleResponse> addVehicle(@RequestBody EmergencyVehicleRequest request) {
        return ResponseEntity.status(201).body(emergencyVehicleService.addVehicle(request));
    }

    @PutMapping("/vehicles/{id}")
    @PreAuthorize("hasAnyRole('EMERGENCY_SERVICES','ADMIN')")
    public ResponseEntity<EmergencyVehicleResponse> updateVehicle(@PathVariable Long id,
                                                                    @RequestBody EmergencyVehicleRequest request) {
        return ResponseEntity.ok(emergencyVehicleService.updateVehicle(id, request));
    }

    @PostMapping("/dispatch")
    @PreAuthorize("hasAnyRole('EMERGENCY_SERVICES','ADMIN')")
    public ResponseEntity<DispatchResponse> dispatch(@RequestBody DispatchRequest request,
                                                       @AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.ok(emergencyVehicleService.dispatch(request, principal.getUser().getId()));
    }

    @PostMapping("/green-corridor")
    @PreAuthorize("hasAnyRole('EMERGENCY_SERVICES','ADMIN')")
    public ResponseEntity<EmergencyVehicleResponse> activateGreenCorridor(@RequestBody GreenCorridorRequest request,
                                                                            @AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.ok(emergencyVehicleService.activateGreenCorridor(request, principal.getUser().getId()));
    }

    @DeleteMapping("/green-corridor/{vehicleId}")
    @PreAuthorize("hasAnyRole('EMERGENCY_SERVICES','ADMIN')")
    public ResponseEntity<Void> deactivateGreenCorridor(@PathVariable String vehicleId) {
        emergencyVehicleService.deactivateGreenCorridor(vehicleId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/vehicle-location")
    @PreAuthorize("hasAnyRole('EMERGENCY_SERVICES','ADMIN')")
    public ResponseEntity<Void> updateVehicleLocation(@RequestBody UpdateVehicleLocationRequest request) {
        emergencyVehicleService.updateVehicleLocation(request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/hospitals")
    public ResponseEntity<List<HospitalResponse>> getHospitals() {
        return ResponseEntity.ok(emergencyVehicleService.getHospitals());
    }
}
