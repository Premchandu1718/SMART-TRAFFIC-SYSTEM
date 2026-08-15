package com.prem.smarttrafficsystem.dto.bus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class ScheduleSlot {
    private String departureTime;
    private String status;
    private int passengerLoad;
    private int delay;
}
