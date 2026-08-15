package com.prem.smarttrafficsystem.dto.signal;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SignalRequest {
    private String signalId;
    private String name;
    private String road;
    private String junction;
    private Double lat;
    private Double lng;
    private String currentPhase;
    private Integer green;
    private Integer yellow;
    private Integer red;
    private Boolean isAdaptive;
    private String status;
}
