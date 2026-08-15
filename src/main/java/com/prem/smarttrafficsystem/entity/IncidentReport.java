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
public class IncidentReport {
    private String timeline;
    private String actionsTaken;
    private String outcome;
    private Integer casualties;
    private String propertyDamage;
}
