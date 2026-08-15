package com.prem.smarttrafficsystem.dto.bus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class MaintenanceLogResponse {
    private Long id;
    private String type;
    private String description;
    private BigDecimal cost;
    private LocalDateTime date;
    private LocalDateTime nextDueDate;
    private String performedBy;
    private String status;
    private String notes;
}
