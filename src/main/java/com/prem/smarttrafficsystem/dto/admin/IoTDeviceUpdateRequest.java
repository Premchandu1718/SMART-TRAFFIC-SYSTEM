package com.prem.smarttrafficsystem.dto.admin;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class IoTDeviceUpdateRequest {
    private String name;
    private String type;
    private String status;
    private Integer samplingInterval;
    private Integer threshold;
    private Boolean isAdaptive;
    private Integer batteryLevel;
}
