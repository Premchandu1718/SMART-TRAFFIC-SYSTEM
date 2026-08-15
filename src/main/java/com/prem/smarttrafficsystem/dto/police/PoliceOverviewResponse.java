package com.prem.smarttrafficsystem.dto.police;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class PoliceOverviewResponse {
    private long activeIncidents;
    private long resolvedToday;
    private long officersOnDuty;
    private long officersTotal;
    private long signalsOverridden;
}
