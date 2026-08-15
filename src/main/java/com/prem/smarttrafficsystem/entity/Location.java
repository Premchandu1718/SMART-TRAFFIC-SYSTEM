package com.prem.smarttrafficsystem.entity;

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
public class Location {
    private String city = "Hyderabad";
    private Double lat = 17.385;
    private Double lng = 78.4867;
}
