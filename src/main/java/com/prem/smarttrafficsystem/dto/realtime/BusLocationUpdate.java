package com.prem.smarttrafficsystem.dto.realtime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

// Field names match frontend/src/contexts/BusContext.js's updateBusLocation(update)
// exactly: { busId, lat, lng, speed, passengers, nextStop } — keep them in sync if
// either side changes.
@Getter
@Setter
@AllArgsConstructor
public class BusLocationUpdate {
    private String busId;
    private Double lat;
    private Double lng;
    private double speed;
    private int passengers;
    private String nextStop;
}