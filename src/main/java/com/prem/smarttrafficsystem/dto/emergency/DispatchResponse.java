package com.prem.smarttrafficsystem.dto.emergency;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class DispatchResponse {
    private EmergencyVehicleResponse vehicle;
    private Long incidentId;
    private String incidentStatus;
}
