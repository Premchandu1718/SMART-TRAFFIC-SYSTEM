package com.prem.smarttrafficsystem.dto.bus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class BusSummary {
    private Long id;
    private String busId;
    private String status;
    private int currentPassengers;
}
