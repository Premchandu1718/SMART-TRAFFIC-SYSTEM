package com.prem.smarttrafficsystem.dto.emergency;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DispatchRequest {
    private String vehicleId;
    private Long incidentId;
    private Integer eta = 8;
}
