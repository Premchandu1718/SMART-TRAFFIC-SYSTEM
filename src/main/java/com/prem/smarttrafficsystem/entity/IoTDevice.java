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
@Table(name = "iot_devices")
@Getter
@Setter
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class IoTDevice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String deviceId;

    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DeviceType type;

    @Enumerated(EnumType.STRING)
    private DeviceStatus status = DeviceStatus.ONLINE;

    @Embedded
    @AttributeOverride(name = "name", column = @Column(name = "location_name"))
    private DeviceLocation location = new DeviceLocation();

    @Embedded
    private DeviceConfig config = new DeviceConfig();

    private LocalDateTime lastPing = LocalDateTime.now();

    private int batteryLevel = 100;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "installed_by")
    private User installedBy;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}
