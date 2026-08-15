package com.prem.smarttrafficsystem.dto.incident;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class UpdateIncidentRequest {
    private String status;
    private String updateMessage;
    private String note;
    private Long assignedTo;
    private LocalDateTime estimatedClearTime;
}
