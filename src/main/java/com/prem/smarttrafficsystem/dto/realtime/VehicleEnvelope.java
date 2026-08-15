package com.prem.smarttrafficsystem.dto.realtime;

import com.prem.smarttrafficsystem.dto.emergency.EmergencyVehicleResponse;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class VehicleEnvelope {
    private EmergencyVehicleResponse vehicle;
}