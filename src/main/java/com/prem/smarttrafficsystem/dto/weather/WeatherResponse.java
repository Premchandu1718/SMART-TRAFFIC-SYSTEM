package com.prem.smarttrafficsystem.dto.weather;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class WeatherResponse {
    private String condition;
    private double temperature;
    private int humidity;
    private double windSpeed;
    private double visibility;
    private String description;
}
