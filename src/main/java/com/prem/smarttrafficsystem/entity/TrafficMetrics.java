package com.prem.smarttrafficsystem.entity;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TrafficMetrics {
    private int vehicleCount = 0;
    private double averageSpeed = 0;

    @Enumerated(EnumType.STRING)
    private CongestionLevel congestionLevel = CongestionLevel.FREE;

    private int congestionScore = 0;
    private double waitTime = 0;
    private double density = 0;
}
