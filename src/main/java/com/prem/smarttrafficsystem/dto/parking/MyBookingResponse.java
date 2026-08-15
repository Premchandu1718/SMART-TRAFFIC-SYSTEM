package com.prem.smarttrafficsystem.dto.parking;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class MyBookingResponse {
    private String bookingId;
    private String slotNumber;
    private LocalDateTime from;
    private LocalDateTime to;
    private String status;
    private String parkingName;
    private String address;
    private double hourlyRate;
}
