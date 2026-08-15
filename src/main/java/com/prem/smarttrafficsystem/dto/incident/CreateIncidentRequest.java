package com.prem.smarttrafficsystem.dto.incident;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CreateIncidentRequest {
    private String type;
    private String severity;
    private String locationName;
    private String road;
    private String landmark;
    private String zone;
    private Double lat;
    private Double lng;
    private String description;
    private List<String> affectedRoutes;
}
