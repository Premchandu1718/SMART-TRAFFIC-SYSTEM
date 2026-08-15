package com.prem.smarttrafficsystem.dto.emergency;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EmergencyVehicleRequest {
    private String vehicleId;
    private String callSign;
    private String type;
    private String registrationPlate;
    private String make;
    private String model;
    private String status;
    private Long assignedToId;
}
