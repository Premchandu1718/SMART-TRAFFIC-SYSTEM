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
@Table(name = "parking_lots")
@Getter
@Setter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class Parking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String parkingId;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    private ParkingType type = ParkingType.OPEN_LOT;

    @Embedded
    private ParkingLocation location = new ParkingLocation();

    @Embedded
    private ParkingCapacity capacity = new ParkingCapacity();

    @Enumerated(EnumType.STRING)
    private ParkingStatus status = ParkingStatus.OPEN;

    @Embedded
    private Pricing pricing = new Pricing();

    @Embedded
    private Facilities facilities = new Facilities();

    @Embedded
    private OperatingHours operatingHours = new OperatingHours();

    @OneToMany(mappedBy = "parking", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ParkingBooking> bookings = new ArrayList<>();

    private LocalDateTime lastUpdated = LocalDateTime.now();

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
