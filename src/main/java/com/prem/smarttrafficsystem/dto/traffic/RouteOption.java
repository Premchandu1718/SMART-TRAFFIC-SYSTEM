package com.prem.smarttrafficsystem.dto.traffic;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class RouteOption {
    private String name;
    private double distanceKm;
    private int durationMinutes;
    private String congestionLevel;
}
