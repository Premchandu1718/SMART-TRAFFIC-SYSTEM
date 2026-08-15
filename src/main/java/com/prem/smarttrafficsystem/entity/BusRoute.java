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
@Table(name = "bus_routes")
@Getter
@Setter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class BusRoute {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String routeId;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    private RouteType type = RouteType.BUS;

    @OneToMany(mappedBy = "route", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("stopOrder ASC")
    private List<RouteStop> stops = new ArrayList<>();

    private Double totalDistance;

    private Integer estimatedDuration;

    private int frequency = 15;

    private String firstDeparture = "06:00";

    private String lastDeparture = "22:00";

    private double fare = 20;

    @OneToMany(mappedBy = "assignedRoute")
    private List<Bus> assignedBuses = new ArrayList<>();

    private boolean isActive = true;

    private String color = "#3b82f6";

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
