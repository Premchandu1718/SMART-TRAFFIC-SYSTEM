package com.prem.smarttrafficsystem.entity;

import jakarta.persistence.Embeddable;
import jakarta.persistence.Embedded;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
public class Destination {

    @Embedded
    private Coordinates coordinates = new Coordinates();

    private String address;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "destination_incident_id")
    private Incident incident;
}
