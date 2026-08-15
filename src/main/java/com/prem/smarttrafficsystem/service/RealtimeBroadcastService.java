package com.prem.smarttrafficsystem.service;

import com.prem.smarttrafficsystem.dto.alert.AlertResponse;
import com.prem.smarttrafficsystem.dto.emergency.EmergencyVehicleResponse;
import com.prem.smarttrafficsystem.dto.incident.IncidentResponse;
import com.prem.smarttrafficsystem.dto.realtime.AlertEnvelope;
import com.prem.smarttrafficsystem.dto.realtime.BusLocationUpdate;
import com.prem.smarttrafficsystem.dto.realtime.IncidentEnvelope;
import com.prem.smarttrafficsystem.dto.realtime.IotSnapshotEnvelope;
import com.prem.smarttrafficsystem.dto.realtime.TrafficSensorSnapshot;
import com.prem.smarttrafficsystem.dto.realtime.VehicleEnvelope;
import com.prem.smarttrafficsystem.dto.realtime.VehicleLocationUpdate;
import com.prem.smarttrafficsystem.dto.signal.SignalResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RealtimeBroadcastService {

    private static final Logger log = LoggerFactory.getLogger(RealtimeBroadcastService.class);

    private final SimpMessagingTemplate messagingTemplate;

    public RealtimeBroadcastService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void broadcastIotSnapshot(List<TrafficSensorSnapshot> sensors) {
        safeSend("/topic/iot", new IotSnapshotEnvelope(sensors));
    }

    public void broadcastBusLocation(BusLocationUpdate update) {
        safeSend("/topic/buses", update);
    }

    public void broadcastIncidentNew(IncidentResponse incident) {
        safeSend("/topic/incidents/new", new IncidentEnvelope(incident));
    }

    public void broadcastIncidentUpdated(IncidentResponse incident) {
        safeSend("/topic/incidents/updated", new IncidentEnvelope(incident));
    }

    public void broadcastAlertNew(AlertResponse alert) {
        safeSend("/topic/alerts/new", new AlertEnvelope(alert));
    }

    public void broadcastVehicleDispatched(EmergencyVehicleResponse vehicle) {
        safeSend("/topic/vehicles/dispatched", new VehicleEnvelope(vehicle));
    }

    public void broadcastGreenCorridor(EmergencyVehicleResponse vehicle) {
        safeSend("/topic/vehicles/green-corridor", new VehicleEnvelope(vehicle));
    }

    public void broadcastVehicleLocation(VehicleLocationUpdate update) {
        safeSend("/topic/vehicles/location", update);
    }

    public void broadcastSignalOverride(SignalResponse signal) {
        safeSend("/topic/signals/override", signal);
    }

    private void safeSend(String destination, Object payload) {
        try {
            messagingTemplate.convertAndSend(destination, payload);
        } catch (Exception e) {
            log.error("WebSocket broadcast to {} failed (REST operation still succeeded): {}", destination, e.getMessage());
        }
    }
}