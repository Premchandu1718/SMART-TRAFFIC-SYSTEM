package com.prem.smarttrafficsystem.dto.realtime;

import com.prem.smarttrafficsystem.dto.incident.IncidentResponse;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class IncidentEnvelope {
    private IncidentResponse incident;
}