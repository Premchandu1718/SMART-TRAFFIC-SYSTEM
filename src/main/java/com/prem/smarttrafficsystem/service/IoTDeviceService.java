package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.admin.IoTDeviceResponse;
import com.prem.smarttrafficsystem.dto.admin.IoTDeviceUpdateRequest;
import com.prem.smarttrafficsystem.entity.DeviceStatus;
import com.prem.smarttrafficsystem.entity.DeviceType;
import com.prem.smarttrafficsystem.entity.IoTDevice;
import com.prem.smarttrafficsystem.repository.IoTDeviceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class IoTDeviceService {

    private final IoTDeviceRepository iotDeviceRepository;

    public IoTDeviceService(IoTDeviceRepository iotDeviceRepository) {
        this.iotDeviceRepository = iotDeviceRepository;
    }

    public List<IoTDeviceResponse> getDevices() {
        return iotDeviceRepository.findAll().stream()
                .sorted((a, b) -> {
                    int statusCmp = a.getStatus().name().compareTo(b.getStatus().name());
                    return statusCmp != 0 ? statusCmp : a.getName().compareTo(b.getName());
                })
                .map(this::toResponse)
                .toList();
    }

    public IoTDeviceResponse updateDevice(Long id, IoTDeviceUpdateRequest request) {
        IoTDevice device = iotDeviceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Device not found"));

        if (request.getName() != null) device.setName(request.getName());
        if (request.getType() != null) device.setType(DeviceType.valueOf(request.getType().toUpperCase()));
        if (request.getStatus() != null) device.setStatus(DeviceStatus.valueOf(request.getStatus().toUpperCase()));
        if (request.getSamplingInterval() != null) device.getConfig().setSamplingInterval(request.getSamplingInterval());
        if (request.getThreshold() != null) device.getConfig().setThreshold(request.getThreshold());
        if (request.getIsAdaptive() != null) device.getConfig().setAdaptive(request.getIsAdaptive());
        if (request.getBatteryLevel() != null) device.setBatteryLevel(request.getBatteryLevel());

        return toResponse(iotDeviceRepository.save(device));
    }

    private IoTDeviceResponse toResponse(IoTDevice device) {
        return new IoTDeviceResponse(
                device.getId(), device.getDeviceId(), device.getName(), device.getType().name(),
                device.getStatus().name(), device.getLocation().getName(), device.getLocation().getRoad(),
                device.getLocation().getCoordinates().getLat(), device.getLocation().getCoordinates().getLng(),
                device.getConfig().getSamplingInterval(), device.getConfig().getThreshold(), device.getConfig().isAdaptive(),
                device.getLastPing(), device.getBatteryLevel(),
                device.getInstalledBy() != null ? device.getInstalledBy().getName() : null,
                device.getCreatedAt(), device.getUpdatedAt()
        );
    }
}
