package com.prem.smarttrafficsystem.dto.incident;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class IncidentResponse {
    private Long id;
    private String incidentId;
    private String type;
    private String severity;
    private String status;
    private LocationSummary location;
    private String description;
    private PersonSummary reportedBy;
    private PersonSummary assignedTo;
    private List<String> affectedRoutes;
    private LocalDateTime estimatedClearTime;
    private LocalDateTime resolvedAt;
    private List<IncidentNoteItem> notes;
    private List<IncidentUpdateItem> updates;
    private String source;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Getter
    @Setter
    @AllArgsConstructor
    public static class LocationSummary {
        private String name;
        private String road;
        private String landmark;
        private String zone;
        private CoordinatesSummary coordinates;
    }

    @Getter
    @Setter
    @AllArgsConstructor
    public static class CoordinatesSummary {
        private Double lat;
        private Double lng;
    }
}