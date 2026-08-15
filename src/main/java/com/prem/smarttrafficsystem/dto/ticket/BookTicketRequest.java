package com.prem.smarttrafficsystem.dto.ticket;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class BookTicketRequest {
    private Long routeId;
    private String from;
    private String to;
    private LocalDate journeyDate;
    private String departureTime;
    private String seatNumber;
    private String seatType;
    private String passengerName;
    private String passengerPhone;
}
