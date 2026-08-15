package com.prem.smarttrafficsystem.dto.realtime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class VehicleLocationUpdate {
    private String vehicleId;
    private Double lat;
    private Double lng;
    private double speed;
    private double heading;
    private String status;
}