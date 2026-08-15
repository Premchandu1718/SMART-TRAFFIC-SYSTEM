package com.prem.smarttrafficsystem.entity;

import jakarta.persistence.Column;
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
public class IncidentLocation {

    @Column(nullable = false)
    private String name;

    @Embedded
    private Coordinates coordinates = new Coordinates();

    private String road;
    private String landmark;
    private String zone;
}
