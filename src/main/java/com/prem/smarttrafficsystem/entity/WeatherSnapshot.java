package com.prem.smarttrafficsystem.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class WeatherSnapshot {
    @Column(name = "weather_condition")
    private String condition;
    private Double temperature;
    private Double visibility;
}