package com.prem.smarttrafficsystem.dto.realtime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

// Wraps the sensor list so the JSON payload is { "sensors": [...] } — matching
// the shape frontend/src/contexts/SocketContext.js expects from '/topic/iot'.
// A dedicated class (instead of Map.of(...)) also avoids an overload-resolution
// ambiguity in SimpMessagingTemplate.convertAndSend(destination, payload) vs.
// convertAndSend(payload, headers) — both accept a Map, so a raw Map argument
// is genuinely ambiguous to javac.
@Getter
@Setter
@AllArgsConstructor
public class IotSnapshotEnvelope {
    private List<TrafficSensorSnapshot> sensors;
}