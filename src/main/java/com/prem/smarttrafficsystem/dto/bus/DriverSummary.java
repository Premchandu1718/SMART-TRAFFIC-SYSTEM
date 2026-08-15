package com.prem.smarttrafficsystem.dto.bus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class DriverSummary {
    private Long id;
    private String name;
    private String driverId;
}
