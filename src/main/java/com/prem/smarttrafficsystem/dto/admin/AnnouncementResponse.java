package com.prem.smarttrafficsystem.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class AnnouncementResponse {
    private Long id;
    private String title;
    private String content;
    private List<String> targetRoles;
    private LocalDateTime scheduledAt;
    private LocalDateTime publishedAt;
    private String createdByName;
    private boolean isPublished;
    private LocalDateTime createdAt;
}
