package com.prem.smarttrafficsystem.dto.parking;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BookParkingRequest {
    private String parkingId;
    private int duration;
}
