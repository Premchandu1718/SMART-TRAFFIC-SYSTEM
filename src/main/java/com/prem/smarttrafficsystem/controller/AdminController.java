package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.admin.*;
import com.prem.smarttrafficsystem.security.UserDetailsImpl;
import com.prem.smarttrafficsystem.service.AdminDashboardService;
import com.prem.smarttrafficsystem.service.AnnouncementService;
import com.prem.smarttrafficsystem.service.IoTDeviceService;
import com.prem.smarttrafficsystem.service.UserAdminService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminDashboardService dashboardService;
    private final UserAdminService userAdminService;
    private final AnnouncementService announcementService;
    private final IoTDeviceService iotDeviceService;

    public AdminController(AdminDashboardService dashboardService, UserAdminService userAdminService,
                            AnnouncementService announcementService, IoTDeviceService iotDeviceService) {
        this.dashboardService = dashboardService;
        this.userAdminService = userAdminService;
        this.announcementService = announcementService;
        this.iotDeviceService = iotDeviceService;
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getDashboardStats() {
        return ResponseEntity.ok(dashboardService.getDashboardStats());
    }

    @GetMapping("/users")
    public ResponseEntity<UserPageResponse> getUsers(@RequestParam(required = false) String role,
                                                        @RequestParam(required = false) Boolean isActive,
                                                        @RequestParam(required = false) String search,
                                                        @RequestParam(defaultValue = "30") int limit,
                                                        @RequestParam(defaultValue = "1") int page) {
        return ResponseEntity.ok(userAdminService.getUsers(role, isActive, search, limit, page));
    }

    @PostMapping("/users")
    public ResponseEntity<UserAdminResponse> createUser(@RequestBody CreateUserRequest request) {
        return ResponseEntity.status(201).body(userAdminService.createUser(request));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<UserAdminResponse> updateUser(@PathVariable Long id, @RequestBody UpdateUserRequest request) {
        return ResponseEntity.ok(userAdminService.updateUser(id, request));
    }

    @PutMapping("/users/{id}/reset-password")
    public ResponseEntity<Void> resetPassword(@PathVariable Long id, @RequestBody ResetPasswordRequest request) {
        userAdminService.resetPassword(id, request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<AuditLogPageResponse> getAuditLogs(
            @RequestParam(required = false) String user,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to,
            @RequestParam(defaultValue = "50") int limit,
            @RequestParam(defaultValue = "1") int page) {
        return ResponseEntity.ok(dashboardService.getAuditLogs(user, role, action, from, to, limit, page));
    }

    @GetMapping("/reports")
    public ResponseEntity<ReportResponse> generateReport(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        return ResponseEntity.ok(dashboardService.generateReport(type, from, to));
    }

    @PostMapping("/announcements")
    public ResponseEntity<AnnouncementResponse> createAnnouncement(@RequestBody AnnouncementRequest request,
                                                                      @AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.status(201).body(announcementService.createAnnouncement(request, principal.getUser().getId()));
    }

    @GetMapping("/announcements")
    public ResponseEntity<List<AnnouncementResponse>> getAnnouncements() {
        return ResponseEntity.ok(announcementService.getAnnouncements());
    }

    @GetMapping("/devices")
    public ResponseEntity<List<IoTDeviceResponse>> getDevices() {
        return ResponseEntity.ok(iotDeviceService.getDevices());
    }

    @PutMapping("/devices/{id}")
    public ResponseEntity<IoTDeviceResponse> updateDevice(@PathVariable Long id, @RequestBody IoTDeviceUpdateRequest request) {
        return ResponseEntity.ok(iotDeviceService.updateDevice(id, request));
    }
}
