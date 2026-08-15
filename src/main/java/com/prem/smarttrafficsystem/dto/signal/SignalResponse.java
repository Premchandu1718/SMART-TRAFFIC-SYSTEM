package com.prem.smarttrafficsystem.dto.signal;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@AllArgsConstructor
public class SignalResponse {
    private Long id;
    private String signalId;
    private String name;
    private String road;
    private String junction;
    private Double lat;
    private Double lng;
    private String currentPhase;
    private boolean isOverridden;
    private OverriddenBySummary overriddenBy;
    private String overrideReason;
    private LocalDateTime overrideAt;
    private int green;
    private int yellow;
    private int red;
    private boolean isAdaptive;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
