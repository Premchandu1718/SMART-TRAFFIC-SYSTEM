package com.prem.smarttrafficsystem.dto.traffic;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;
import java.util.Map;

@Getter
@Setter
@AllArgsConstructor
public class TrafficStatsResponse {
    private List<HourlyTrafficStat> hourly;
    private Map<String, Long> congestionDistribution;
    private double overallAverageSpeed;
}
