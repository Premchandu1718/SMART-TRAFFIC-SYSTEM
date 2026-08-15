package com.prem.smarttrafficsystem.controller;

import com.prem.smarttrafficsystem.dto.notification.MyNotificationsResponse;
import com.prem.smarttrafficsystem.security.UserDetailsImpl;
import com.prem.smarttrafficsystem.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notification")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<MyNotificationsResponse> getMyNotifications(@AuthenticationPrincipal UserDetailsImpl principal) {
        return ResponseEntity.ok(notificationService.getMyNotifications(principal.getUser().getId()));
    }

    @PutMapping("/read")
    public ResponseEntity<Void> markAllRead(@AuthenticationPrincipal UserDetailsImpl principal) {
        notificationService.markAllRead(principal.getUser().getId());
        return ResponseEntity.ok().build();
    }
}
