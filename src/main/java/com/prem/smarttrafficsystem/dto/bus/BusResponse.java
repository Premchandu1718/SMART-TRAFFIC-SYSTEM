package com.prem.smarttrafficsystem.dto.bus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class BusResponse {
    private Long id;
    private String busId;
    private String registrationPlate;
    private String make;
    private String model;
    private Integer year;
    private int capacityTotal;
    private String fuelType;
    private String gpsDeviceId;
    private String status;
    private Double currentLat;
    private Double currentLng;
    private double currentSpeed;
    private int currentPassengers;
    private String nextStop;
    private int routeProgress;
    private boolean isOnline;
    private String color;
    private DriverSummary assignedDriver;
    private RouteSummary assignedRoute;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
