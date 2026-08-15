package com.prem.smarttrafficsystem.dto.alert;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class AlertResponse {
    private Long id;
    private String title;
    private String message;
    private String severity;
    private List<String> targetRoles;
    private String targetZone;
    private CreatorSummary createdBy;
    private boolean isActive;
    private LocalDateTime expiresAt;
    private LocalDateTime createdAt;
}
