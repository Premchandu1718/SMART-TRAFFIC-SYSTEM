package com.prem.smarttrafficsystem.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class TrafficDayStat {
    private String date;
    private double avgSpeed;
    private double avgVehicles;
    private double avgCongestion;
}
