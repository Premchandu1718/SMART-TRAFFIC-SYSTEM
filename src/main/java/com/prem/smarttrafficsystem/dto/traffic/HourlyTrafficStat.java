package com.prem.smarttrafficsystem.dto.traffic;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class HourlyTrafficStat {
    private int hour;
    private double avgSpeed;
    private double avgVehicles;
    private double avgCongestion;
}
