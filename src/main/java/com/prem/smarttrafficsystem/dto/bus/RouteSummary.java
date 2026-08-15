package com.prem.smarttrafficsystem.dto.bus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class RouteSummary {
    private Long id;
    private String name;
    private String routeId;
}
