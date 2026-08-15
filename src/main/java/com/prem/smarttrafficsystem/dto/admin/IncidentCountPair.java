package com.prem.smarttrafficsystem.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class IncidentCountPair {
    private long active;
    private long resolvedToday;
}
