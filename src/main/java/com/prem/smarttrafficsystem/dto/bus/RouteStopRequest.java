package com.prem.smarttrafficsystem.dto.bus;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RouteStopRequest {
    private String name;
    private Double lat;
    private Double lng;
    private Integer dwellTime;
    private Integer stopOrder;
}
