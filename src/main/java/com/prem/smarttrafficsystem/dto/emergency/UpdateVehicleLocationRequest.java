package com.prem.smarttrafficsystem.dto.emergency;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateVehicleLocationRequest {
    private String vehicleId;
    private Double lat;
    private Double lng;
    private Double speed = 0.0;
    private Double heading = 0.0;
    private String status;
}
