package com.prem.smarttrafficsystem.dto.parking;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class ParkingLotResponse {
    private Long id;
    private String parkingId;
    private String name;
    private String type;
    private String address;
    private Double lat;
    private Double lng;
    private int capacityTotal;
    private int capacityAvailable;
    private int occupancyPercent;
    private String status;
    private double hourlyRate;
    private double dailyRate;
    private String currency;
    private boolean cctv;
    private boolean covered;
    private boolean evCharging;
    private boolean attendant;
    private String openTime;
    private String closeTime;
    private boolean twentyFourHours;
}
