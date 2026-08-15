package com.prem.smarttrafficsystem.dto.admin;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
public class AnnouncementRequest {
    private String title;
    private String content;
    private List<String> targetRoles;
    private LocalDateTime scheduledAt;
}
