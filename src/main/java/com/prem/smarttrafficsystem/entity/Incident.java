package com.prem.smarttrafficsystem.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "incidents", indexes = {
        @Index(name = "idx_status_severity", columnList = "status, severity"),
        @Index(name = "idx_created_at", columnList = "createdAt")
})
@Getter
@Setter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class Incident {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String incidentId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private IncidentType type;

    @Enumerated(EnumType.STRING)
    private IncidentSeverity severity = IncidentSeverity.MEDIUM;

    @Enumerated(EnumType.STRING)
    private IncidentStatus status = IncidentStatus.REPORTED;

    @Embedded
    private IncidentLocation location = new IncidentLocation();

    @Column(length = 2000)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reported_by", nullable = false)
    private User reportedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to")
    private User assignedTo;

    @ElementCollection
    @CollectionTable(name = "incident_affected_routes", joinColumns = @JoinColumn(name = "incident_id"))
    @Column(name = "route_name")
    private List<String> affectedRoutes = new ArrayList<>();

    private LocalDateTime estimatedClearTime;

    private LocalDateTime resolvedAt;

    @ElementCollection
    @CollectionTable(name = "incident_images", joinColumns = @JoinColumn(name = "incident_id"))
    @Column(name = "image_url")
    private List<String> images = new ArrayList<>();

    @OneToMany(mappedBy = "incident", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<IncidentNote> notes = new ArrayList<>();

    @OneToMany(mappedBy = "incident", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<IncidentUpdate> updates = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "incident_emergency_vehicles", joinColumns = @JoinColumn(name = "incident_id"))
    private List<EmergencyVehicleDispatch> emergencyVehicles = new ArrayList<>();

    @ManyToMany
    @JoinTable(
            name = "incident_links",
            joinColumns = @JoinColumn(name = "incident_id"),
            inverseJoinColumns = @JoinColumn(name = "linked_incident_id")
    )
    private List<Incident> linkedIncidents = new ArrayList<>();

    private boolean isFalseAlarm = false;

    @Embedded
    private IncidentReport reportFiled = new IncidentReport();

    @Enumerated(EnumType.STRING)
    private IncidentSource source = IncidentSource.CITIZEN;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
