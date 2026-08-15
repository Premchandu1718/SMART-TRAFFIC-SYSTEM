package com.prem.smarttrafficsystem.dto.bus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class DriverResponse {
    private Long id;
    private String driverId;
    private String name;
    private String licenseNumber;
    private String phone;
    private String email;
    private String status;
    private int onTimePercentage;
    private int totalTrips;
    private BusSummary assignedBus;
    private boolean flaggedForReview;
    private String flagReason;
}
