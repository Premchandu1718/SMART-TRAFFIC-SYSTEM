package com.prem.smarttrafficsystem.dto.traffic;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class HeatmapPoint {
    private String name;
    private Double lat;
    private Double lng;
    private double intensity;
}
