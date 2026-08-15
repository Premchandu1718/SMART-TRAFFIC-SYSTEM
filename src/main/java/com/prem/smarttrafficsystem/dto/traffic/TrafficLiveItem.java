package com.prem.smarttrafficsystem.dto.traffic;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class TrafficLiveItem {
    private String sensorId;
    private String name;
    private String road;
    private Double lat;
    private Double lng;
    private int vehicleCount;
    private double averageSpeed;
    private String congestionLevel;
    private LocalDateTime timestamp;
}
