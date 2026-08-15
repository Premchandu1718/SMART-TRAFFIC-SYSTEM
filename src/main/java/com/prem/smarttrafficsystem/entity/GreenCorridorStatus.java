package com.prem.smarttrafficsystem.entity;

import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
public class GreenCorridorStatus {
    private boolean isActive = false;
    private LocalDateTime activatedAt;
    private LocalDateTime estimatedArrival;
}
