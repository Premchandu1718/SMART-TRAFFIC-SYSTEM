package com.prem.smarttrafficsystem.dto.incident;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class IncidentUpdateItem {
    private String message;
    private String updatedBy;
    private String status;
    private LocalDateTime timestamp;
}
