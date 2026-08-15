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
@Table(name = "officer_profiles")
@Getter
@Setter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class OfficerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String badge;

    @Column(nullable = false)
    private String name;

    @Column(name = "officer_rank")
    private String rank = "Police Constable";

    private String phone = "";

    private String email = "";

    private String zone = "Central";

    @Enumerated(EnumType.STRING)
    private OfficerStatus status = OfficerStatus.AVAILABLE;

    @Embedded
    private Coordinates currentLocation = new Coordinates();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_incident")
    private Incident assignedIncident;

    private String shift = "morning";

    private int routeIndex = 0;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
