package com.prem.smarttrafficsystem.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "signal_override_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OverrideHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private SignalPhase phase;

    @Column(name = "performed_by")
    private String by;

    private String reason;

    private LocalDateTime at;

    @Column(name = "override_until") // ✅ FIX: Avoid reserved SQL keyword
    private LocalDateTime until;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "signal_id", nullable = false)
    private TrafficSignal signal;
}