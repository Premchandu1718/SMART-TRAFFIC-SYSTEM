package com.prem.smarttrafficsystem.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "buses")
@Getter
@Setter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class Bus {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String busId;

    @Column(nullable = false)
    private String registrationPlate;

    private String make;
    private String model;
    private Integer year;

    @Embedded
    private Capacity capacity = new Capacity();

    @Enumerated(EnumType.STRING)
    private FuelType fuelType = FuelType.DIESEL;

    private String gpsDeviceId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "driver_id")
    private Driver assignedDriver;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "route_id")
    private BusRoute assignedRoute;

    @Enumerated(EnumType.STRING)
    private BusStatus status = BusStatus.ACTIVE;

    @Embedded
    private Coordinates currentLocation = new Coordinates();

    private double currentSpeed = 0;

    private int currentPassengers = 0;

    private String nextStop;

    private int routeProgress = 0;

    private LocalDateTime lastPing = LocalDateTime.now();

    private boolean isOnline = true;

    private String color = "#10b981";

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
