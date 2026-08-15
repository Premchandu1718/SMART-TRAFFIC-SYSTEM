package com.prem.smarttrafficsystem.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "traffic_logs", indexes = {
        @Index(name = "idx_traffic_sensor", columnList = "sensorId"),
        @Index(name = "idx_traffic_timestamp", columnList = "timestamp")
})
@Getter
@Setter
@NoArgsConstructor
public class TrafficLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String sensorId;

    @Embedded
    private TrafficLocation location = new TrafficLocation();

    @Embedded
    private TrafficMetrics metrics = new TrafficMetrics();

    @Embedded
    private SignalSnapshot signal = new SignalSnapshot();

    @Embedded
    private WeatherSnapshot weather = new WeatherSnapshot();

    private LocalDateTime timestamp = LocalDateTime.now();
}
