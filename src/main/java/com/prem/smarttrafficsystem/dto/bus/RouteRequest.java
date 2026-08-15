package com.prem.smarttrafficsystem.dto.bus;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class RouteRequest {
    private String routeId;
    private String name;
    private String type;
    private Double totalDistance;
    private Integer estimatedDuration;
    private Integer frequency;
    private String firstDeparture;
    private String lastDeparture;
    private Double fare;
    private String color;
    private Boolean isActive;
    private List<RouteStopRequest> stops;
}
