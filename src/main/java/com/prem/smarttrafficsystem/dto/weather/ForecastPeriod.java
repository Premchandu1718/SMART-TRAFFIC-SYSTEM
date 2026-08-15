package com.prem.smarttrafficsystem.dto.weather;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class ForecastPeriod {
    private String time;
    private String condition;
    private double temperature;
    private int precipitationChance;
}
