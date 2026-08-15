package com.prem.smarttrafficsystem.dto.weather;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class ForecastResponse {
    private List<ForecastPeriod> periods;
}
