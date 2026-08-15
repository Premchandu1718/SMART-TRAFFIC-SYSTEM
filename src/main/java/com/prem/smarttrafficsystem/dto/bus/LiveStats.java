package com.prem.smarttrafficsystem.dto.bus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class LiveStats {
    private int totalPassengers;
    private int totalRevenue;
    private int activeBuses;
    private int overallLoad;
    private int totalCapacity;
}
