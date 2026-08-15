package com.prem.smarttrafficsystem.dto.police;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class OfficerResponse {
    private Long id;
    private String badge;
    private String name;
    private String rank;
    private String phone;
    private String email;
    private String zone;
    private String status;
    private Double lat;
    private Double lng;
    private String shift;
    private Long assignedIncidentId;
}
