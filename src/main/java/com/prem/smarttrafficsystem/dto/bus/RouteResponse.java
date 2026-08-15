package com.prem.smarttrafficsystem.dto.bus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class RouteResponse {
    private Long id;
    private String routeId;
    private String name;
    private String type;
    private List<RouteStopResponse> stops;
    private Double totalDistance;
    private Integer estimatedDuration;
    private int frequency;
    private String firstDeparture;
    private String lastDeparture;
    private double fare;
    private boolean isActive;
    private String color;
    private List<BusSummary> assignedBuses;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
