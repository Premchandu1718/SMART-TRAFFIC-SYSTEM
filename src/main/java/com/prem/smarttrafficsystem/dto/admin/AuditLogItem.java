package com.prem.smarttrafficsystem.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class AuditLogItem {
    private Long id;
    private String userName;
    private String userRole;
    private String action;
    private String entity;
    private String entityId;
    private String details;
    private String ip;
    private LocalDateTime timestamp;
}
