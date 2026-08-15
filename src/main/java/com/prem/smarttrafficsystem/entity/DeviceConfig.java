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
public class DeviceConfig {
    private int samplingInterval = 30;
    private int threshold = 80;
    private boolean isAdaptive = true;
}
