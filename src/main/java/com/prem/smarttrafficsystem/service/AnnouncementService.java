package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.admin.AnnouncementRequest;
import com.prem.smarttrafficsystem.dto.admin.AnnouncementResponse;
import com.prem.smarttrafficsystem.entity.Announcement;
import com.prem.smarttrafficsystem.entity.Notification;
import com.prem.smarttrafficsystem.entity.NotificationType;
import com.prem.smarttrafficsystem.entity.User;
import com.prem.smarttrafficsystem.repository.AnnouncementRepository;
import com.prem.smarttrafficsystem.repository.NotificationRepository;
import com.prem.smarttrafficsystem.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public AnnouncementService(AnnouncementRepository announcementRepository, UserRepository userRepository,
                                NotificationRepository notificationRepository) {
        this.announcementRepository = announcementRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    public AnnouncementResponse createAnnouncement(AnnouncementRequest request, Long currentUserId) {
        User creator = userRepository.findById(currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        Announcement announcement = new Announcement();
        announcement.setTitle(request.getTitle());
        announcement.setContent(request.getContent());
        if (request.getTargetRoles() != null) announcement.setTargetRoles(request.getTargetRoles());
        announcement.setScheduledAt(request.getScheduledAt());
        announcement.setCreatedBy(creator);

        Announcement saved = announcementRepository.save(announcement);

        List<User> activeUsers = userRepository.findAll().stream().filter(User::isActive).toList();
        for (User target : activeUsers) {
            Notification notification = new Notification();
            notification.setUser(target);
            notification.setTitle(saved.getTitle());
            notification.setMessage(saved.getContent());
            notification.setType(NotificationType.SYSTEM);
            notification.setRelatedId(String.valueOf(saved.getId()));
            notificationRepository.save(notification);
        }

        return toResponse(saved);
    }

    public List<AnnouncementResponse> getAnnouncements() {
        return announcementRepository.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(20)
                .map(this::toResponse)
                .toList();
    }

    private AnnouncementResponse toResponse(Announcement announcement) {
        return new AnnouncementResponse(
                announcement.getId(), announcement.getTitle(), announcement.getContent(),
                announcement.getTargetRoles(), announcement.getScheduledAt(), announcement.getPublishedAt(),
                announcement.getCreatedBy() != null ? announcement.getCreatedBy().getName() : null,
                announcement.isPublished(), announcement.getCreatedAt()
        );
    }
}
