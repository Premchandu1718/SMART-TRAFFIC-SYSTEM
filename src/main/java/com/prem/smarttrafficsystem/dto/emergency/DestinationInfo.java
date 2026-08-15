package com.prem.smarttrafficsystem.dto.emergency;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class DestinationInfo {
    private Double lat;
    private Double lng;
    private String address;
    private Long incidentId;
}
