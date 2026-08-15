package com.prem.smarttrafficsystem.entity;

import jakarta.persistence.Embeddable;
import jakarta.persistence.Embedded;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ParkingLocation {
    private String address;

    @Embedded
    private Coordinates coordinates = new Coordinates();
}
