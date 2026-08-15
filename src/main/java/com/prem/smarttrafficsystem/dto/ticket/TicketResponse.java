package com.prem.smarttrafficsystem.dto.ticket;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class TicketResponse {
    private Long id;
    private String ticketId;
    private TicketRouteSummary route;
    private String fromLocation;
    private String toLocation;
    private LocalDate journeyDate;
    private String departureTime;
    private String seatNumber;
    private String seatType;
    private String passengerName;
    private String passengerPhone;
    private BigDecimal fare;
    private String status;
    private String paymentStatus;
    private String qrCode;
    private LocalDateTime cancelledAt;
    private String refundStatus;
    private LocalDateTime createdAt;
}
