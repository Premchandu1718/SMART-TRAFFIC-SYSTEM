package com.prem.smarttrafficsystem.dto.bus;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BusRequest {
    private String busId;
    private String registrationPlate;
    private String make;
    private String model;
    private Integer year;
    private String fuelType;
    private String gpsDeviceId;
    private Long assignedDriverId;
    private Long assignedRouteId;
    private String status;
    private String color;
}
