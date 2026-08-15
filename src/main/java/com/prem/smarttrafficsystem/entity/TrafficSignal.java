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
@Table(name = "traffic_signals")
@Getter
@Setter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class TrafficSignal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String signalId;

    @Column(nullable = false)
    private String name;

    @Embedded
    private SignalLocation location = new SignalLocation();

    @Enumerated(EnumType.STRING)
    private SignalPhase currentPhase = SignalPhase.GREEN;

    private boolean isOverridden = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "overridden_by")
    private User overriddenBy;

    private String overrideReason;

    private LocalDateTime overrideAt;

    @Embedded
    private SignalCycle cycle = new SignalCycle();

    private boolean isAdaptive = true;

    @Enumerated(EnumType.STRING)
    private SignalStatus status = SignalStatus.ONLINE;

    @OneToMany(mappedBy = "signal", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OverrideHistory> overrideHistory = new ArrayList<>();

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
