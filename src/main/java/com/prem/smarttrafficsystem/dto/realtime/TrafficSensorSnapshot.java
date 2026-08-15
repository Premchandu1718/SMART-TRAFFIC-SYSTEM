package com.prem.smarttrafficsystem.dto.realtime;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

// Mirrors what the frontend already expects from its Socket.IO-era 'iot_data' event:
// { sensorId, location: { name, zone, coordinates: { lat, lng } }, metrics: { ... } }
// See frontend/src/components/common/LeafletMap.js (reads location.coordinates, metrics.congestionLevel)
// and frontend/src/pages/police/PoliceHeatmap.js (reads location.zone).
@Getter
@Setter
@AllArgsConstructor
public class TrafficSensorSnapshot {
    private String sensorId;
    private LocationInfo location;
    private MetricsInfo metrics;

    @Getter
    @Setter
    @AllArgsConstructor
    public static class LocationInfo {
        private String name;
        private String zone;
        private CoordinatesInfo coordinates;
    }

    @Getter
    @Setter
    @AllArgsConstructor
    public static class CoordinatesInfo {
        private Double lat;
        private Double lng;
    }

    @Getter
    @Setter
    @AllArgsConstructor
    public static class MetricsInfo {
        private int vehicleCount;
        private double averageSpeed;
        // Deliberately a lowercase string, not the raw enum — frontend compares
        // against 'free' | 'moderate' | 'heavy' | 'severe'.
        private String congestionLevel;
        private int congestionScore;
        private double waitTime;
    }
}