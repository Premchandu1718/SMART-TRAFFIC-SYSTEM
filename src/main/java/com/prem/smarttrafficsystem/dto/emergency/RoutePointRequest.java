package com.prem.smarttrafficsystem.dto.emergency;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RoutePointRequest {
    private Double lat;
    private Double lng;
    private String signalId;
}
