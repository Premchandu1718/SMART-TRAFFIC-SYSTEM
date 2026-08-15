package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.notification.MyNotificationsResponse;
import com.prem.smarttrafficsystem.dto.notification.NotificationResponse;
import com.prem.smarttrafficsystem.entity.Notification;
import com.prem.smarttrafficsystem.entity.User;
import com.prem.smarttrafficsystem.repository.NotificationRepository;
import com.prem.smarttrafficsystem.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    public MyNotificationsResponse getMyNotifications(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        var data = notificationRepository.findByUserOrderByTimestampDesc(user).stream()
                .limit(30)
                .map(n -> new NotificationResponse(n.getId(), n.getTitle(), n.getMessage(), n.getType().name(),
                        n.getRelatedId(), n.isRead(), n.getTimestamp()))
                .toList();

        long unreadCount = notificationRepository.countByUserAndIsReadFalse(user);

        return new MyNotificationsResponse(data, unreadCount);
    }

    public void markAllRead(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        var unread = notificationRepository.findByUserAndIsReadFalse(user);
        for (Notification n : unread) {
            n.setRead(true);
        }
        notificationRepository.saveAll(unread);
    }
}
