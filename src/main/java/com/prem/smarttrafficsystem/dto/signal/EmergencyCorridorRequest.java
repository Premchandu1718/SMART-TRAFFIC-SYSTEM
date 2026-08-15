package com.prem.smarttrafficsystem.dto.signal;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class EmergencyCorridorRequest {
    private List<String> signalIds;
    private String reason;
    private String vehicleId;
    private Integer duration = 600;
}
