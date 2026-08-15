package com.prem.smarttrafficsystem.dto.bus;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
public class MaintenanceLogRequest {
    private String type;
    private String description;
    private BigDecimal cost;
    private LocalDateTime date;
    private LocalDateTime nextDueDate;
    private String performedBy;
    private String status;
    private String notes;
}
