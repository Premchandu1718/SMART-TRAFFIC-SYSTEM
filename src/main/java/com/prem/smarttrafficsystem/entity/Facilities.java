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
public class Facilities {
    private boolean cctv;
    private boolean covered;
    private boolean evCharging;
    private boolean attendant;
}
