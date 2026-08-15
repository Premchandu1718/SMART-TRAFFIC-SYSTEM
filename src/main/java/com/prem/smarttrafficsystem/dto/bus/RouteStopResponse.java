package com.prem.smarttrafficsystem.dto.bus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class RouteStopResponse {
    private Long id;
    private String name;
    private Double lat;
    private Double lng;
    private Integer dwellTime;
    private Integer stopOrder;
}
