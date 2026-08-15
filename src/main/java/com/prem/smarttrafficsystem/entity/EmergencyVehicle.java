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
@Table(name = "emergency_vehicles")
@Getter
@Setter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class EmergencyVehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String vehicleId;

    @Column(nullable = false)
    private String callSign;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EmergencyVehicleType type;

    private String registrationPlate;

    private String make;

    private String model;

    @Enumerated(EnumType.STRING)
    private EmergencyVehicleStatus status = EmergencyVehicleStatus.AVAILABLE;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to")
    private User assignedTo;

    @ElementCollection
    @CollectionTable(name = "emergency_vehicle_crew", joinColumns = @JoinColumn(name = "vehicle_id"))
    private List<CrewMember> crew = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "emergency_vehicle_equipment", joinColumns = @JoinColumn(name = "vehicle_id"))
    private List<EquipmentItem> equipment = new ArrayList<>();

    @Embedded
    private Coordinates currentLocation = new Coordinates();

    private String currentAddress;

    private LocalDateTime currentLocationUpdatedAt = LocalDateTime.now();

    @Embedded
    @AttributeOverrides({
            @AttributeOverride(name = "coordinates.lat", column = @Column(name = "destination_lat")),
            @AttributeOverride(name = "coordinates.lng", column = @Column(name = "destination_lng"))
    })
    private Destination destination = new Destination();

    @Embedded
    private GreenCorridorStatus greenCorridor = new GreenCorridorStatus();

    @ElementCollection
    @CollectionTable(name = "emergency_vehicle_corridor_route", joinColumns = @JoinColumn(name = "vehicle_id"))
    private List<Coordinates> corridorRoute = new ArrayList<>();

    private double speed = 0;

    private double heading = 0;

    @ElementCollection
    @CollectionTable(name = "emergency_vehicle_mission_history", joinColumns = @JoinColumn(name = "vehicle_id"))
    private List<MissionRecord> missionHistory = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "emergency_vehicle_route_coords", joinColumns = @JoinColumn(name = "vehicle_id"))
    private List<Coordinates> routeCoords = new ArrayList<>();

    private int routeIndex = 0;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
