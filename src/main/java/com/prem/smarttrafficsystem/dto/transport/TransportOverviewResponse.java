package com.prem.smarttrafficsystem.dto.transport;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class TransportOverviewResponse {
    private long totalBuses;
    private long activeBuses;
    private long totalDrivers;
    private long driversOnDuty;
    private long activeRoutes;
    private int totalPassengers;
    private int onTimePercentage;
    private double revenueToday;
}
