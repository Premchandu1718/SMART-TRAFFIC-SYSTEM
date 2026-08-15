package com.prem.smarttrafficsystem.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class ReportResponse {
    private List<TrafficDayStat> traffic;
    private List<IncidentTypeSeverityCount> incidents;
    private List<BusStatusSummary> buses;
    private LocalDateTime periodFrom;
    private LocalDateTime periodTo;
}
