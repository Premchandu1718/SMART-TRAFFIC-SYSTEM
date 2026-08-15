package com.prem.smarttrafficsystem.dto.emergency;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class EmergencyVehicleResponse {
    private Long id;
    private String vehicleId;
    private String callSign;
    private String type;
    private String registrationPlate;
    private String make;
    private String model;
    private String status;
    private AssigneeSummary assignedTo;
    private Double currentLat;
    private Double currentLng;
    private String currentAddress;
    private DestinationInfo destination;
    private boolean greenCorridorActive;
    private LocalDateTime greenCorridorActivatedAt;
    private LocalDateTime greenCorridorEstimatedArrival;
    private double speed;
    private double heading;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
