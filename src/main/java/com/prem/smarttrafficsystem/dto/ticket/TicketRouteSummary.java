package com.prem.smarttrafficsystem.dto.ticket;

import com.prem.smarttrafficsystem.dto.bus.RouteStopResponse;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class TicketRouteSummary {
    private Long id;
    private String name;
    private String routeId;
    private List<RouteStopResponse> stops;
}
