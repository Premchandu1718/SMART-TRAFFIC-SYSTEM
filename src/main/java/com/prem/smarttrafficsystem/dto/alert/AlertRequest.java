package com.prem.smarttrafficsystem.dto.alert;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
public class AlertRequest {
    private String title;
    private String message;
    private String severity;
    private List<String> targetRoles;
    private String targetZone;
    private LocalDateTime expiresAt;
}
