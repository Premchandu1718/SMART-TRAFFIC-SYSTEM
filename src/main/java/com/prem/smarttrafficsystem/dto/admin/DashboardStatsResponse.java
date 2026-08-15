package com.prem.smarttrafficsystem.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;
import java.util.Map;

@Getter
@Setter
@AllArgsConstructor
public class DashboardStatsResponse {
    private CountPair users;
    private CountPair buses;
    private IncidentCountPair incidents;
    private CountPair devices;
    private Map<String, Long> usersByRole;
    private List<AuditLogItem> recentAudit;
}
