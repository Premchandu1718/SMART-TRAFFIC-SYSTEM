package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.bus.*;
import com.prem.smarttrafficsystem.service.BusRouteService;
import com.prem.smarttrafficsystem.service.BusService;
import com.prem.smarttrafficsystem.service.DriverService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/buses")
public class BusController {

    private final BusService busService;
    private final BusRouteService busRouteService;
    private final DriverService driverService;

    public BusController(BusService busService, BusRouteService busRouteService, DriverService driverService) {
        this.busService = busService;
        this.busRouteService = busRouteService;
        this.driverService = driverService;
    }

    // ---- Buses ----

    @GetMapping
    public ResponseEntity<List<BusResponse>> getBuses(@RequestParam(required = false) String status,
                                                        @RequestParam(required = false) Long route,
                                                        @RequestParam(required = false) String search) {
        return ResponseEntity.ok(busService.getBuses(status, route, search));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('TRANSPORT_AGENCY','ADMIN')")
    public ResponseEntity<BusResponse> createBus(@RequestBody BusRequest request) {
        return ResponseEntity.status(201).body(busService.createBus(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BusDetailResponse> getBus(@PathVariable Long id) {
        BusResponse bus = busService.getBus(id);
        List<MaintenanceLogResponse> maintenance = busService.getRecentMaintenance(id);
        return ResponseEntity.ok(new BusDetailResponse(bus, maintenance));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('TRANSPORT_AGENCY','ADMIN')")
    public ResponseEntity<BusResponse> updateBus(@PathVariable Long id, @RequestBody BusRequest request) {
        return ResponseEntity.ok(busService.updateBus(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TRANSPORT_AGENCY','ADMIN')")
    public ResponseEntity<Void> deleteBus(@PathVariable Long id) {
        busService.deleteBus(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/maintenance")
    @PreAuthorize("hasAnyRole('TRANSPORT_AGENCY','ADMIN')")
    public ResponseEntity<MaintenanceLogResponse> addMaintenance(@PathVariable Long id,
                                                                   @RequestBody MaintenanceLogRequest request) {
        return ResponseEntity.status(201).body(busService.addMaintenance(id, request));
    }

    @GetMapping("/passengers/stats")
    @PreAuthorize("hasAnyRole('TRANSPORT_AGENCY','ADMIN')")
    public ResponseEntity<PassengerStatsResponse> getPassengerStats() {
        return ResponseEntity.ok(busService.getPassengerStats());
    }

    // ---- Routes ----

    @GetMapping("/routes")
    public ResponseEntity<List<RouteResponse>> getRoutes() {
        return ResponseEntity.ok(busRouteService.getRoutes());
    }

    @PostMapping("/routes")
    @PreAuthorize("hasAnyRole('TRANSPORT_AGENCY','ADMIN')")
    public ResponseEntity<RouteResponse> createRoute(@RequestBody RouteRequest request) {
        return ResponseEntity.status(201).body(busRouteService.createRoute(request));
    }

    @GetMapping("/routes/{id}")
    public ResponseEntity<RouteResponse> getRoute(@PathVariable Long id) {
        return ResponseEntity.ok(busRouteService.getRoute(id));
    }

    @PutMapping("/routes/{id}")
    @PreAuthorize("hasAnyRole('TRANSPORT_AGENCY','ADMIN')")
    public ResponseEntity<RouteResponse> updateRoute(@PathVariable Long id, @RequestBody RouteRequest request) {
        return ResponseEntity.ok(busRouteService.updateRoute(id, request));
    }

    @GetMapping("/routes/{id}/schedule")
    public ResponseEntity<ScheduleResponse> getSchedule(@PathVariable Long id) {
        return ResponseEntity.ok(busRouteService.getSchedule(id));
    }

    // ---- Drivers ----

    @GetMapping("/drivers")
    @PreAuthorize("hasAnyRole('TRANSPORT_AGENCY','ADMIN')")
    public ResponseEntity<List<DriverResponse>> getDrivers() {
        return ResponseEntity.ok(driverService.getDrivers());
    }

    @PostMapping("/drivers")
    @PreAuthorize("hasAnyRole('TRANSPORT_AGENCY','ADMIN')")
    public ResponseEntity<DriverResponse> createDriver(@RequestBody DriverRequest request) {
        return ResponseEntity.status(201).body(driverService.createDriver(request));
    }

    @PutMapping("/drivers/{id}")
    @PreAuthorize("hasAnyRole('TRANSPORT_AGENCY','ADMIN')")
    public ResponseEntity<DriverResponse> updateDriver(@PathVariable Long id, @RequestBody DriverRequest request) {
        return ResponseEntity.ok(driverService.updateDriver(id, request));
    }
}
