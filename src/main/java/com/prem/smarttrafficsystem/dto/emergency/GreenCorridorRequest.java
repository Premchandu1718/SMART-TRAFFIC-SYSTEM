package com.prem.smarttrafficsystem.dto.emergency;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class GreenCorridorRequest {
    private String vehicleId;
    private Double destinationLat;
    private Double destinationLng;
    private String destinationAddress;
    private List<RoutePointRequest> route;
    private Long incidentId;
}
