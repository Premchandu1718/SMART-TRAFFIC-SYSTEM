package com.prem.smarttrafficsystem.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class IoTDeviceResponse {
    private Long id;
    private String deviceId;
    private String name;
    private String type;
    private String status;
    private String locationName;
    private String road;
    private Double lat;
    private Double lng;
    private int samplingInterval;
    private int threshold;
    private boolean isAdaptive;
    private LocalDateTime lastPing;
    private int batteryLevel;
    private String installedByName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
