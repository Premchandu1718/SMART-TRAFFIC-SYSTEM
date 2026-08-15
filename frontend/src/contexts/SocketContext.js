// frontend/src/contexts/SocketContext.js
import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

// Topic contract with the backend (see WebSocketConfig.java / RealtimeBroadcastService.java):
//   /topic/iot                    -> { sensors: [...] }              (LIVE - Phase 1)
//   /topic/buses                  -> single bus update object        (LIVE - Phase 1)
//   /topic/incidents/new          -> { incident }                    (Phase 2, not yet published)
//   /topic/incidents/updated      -> { incident }                    (Phase 2, not yet published)
//   /topic/alerts/new             -> { alert }                       (Phase 2, not yet published)
//   /topic/vehicles/location      -> vehicle location object         (Phase 2, not yet published)
//   /topic/vehicles/dispatched    -> { vehicle }                     (Phase 2, not yet published)
//   /topic/vehicles/green-corridor-> corridor data                   (Phase 2, not yet published)
//   /topic/officers/location      -> officer location object         (Phase 2, not yet published)
//   /topic/signals/override       -> signal override object          (Phase 2, not yet published)
//   /topic/announcements          -> { announcement }                (Phase 2, not yet published)
//   /topic/escalations            -> escalation data                 (Phase 2, not yet published)
//   /topic/clearances             -> clearance request data          (Phase 2, not yet published)
//   /topic/transport-notifications-> transport notification data     (Phase 2, not yet published)
// Subscribing to a topic nobody publishes to yet is harmless - it just never fires
// until the matching backend broadcast is added.

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const clientRef = useRef(null);
  const eventQueueRef = useRef([]);

  const [connected, setConnected] = useState(false);
  const [iotData, setIotData] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [vehicles, setVehicles] = useState({});
  const [buses, setBuses] = useState({});
  const [officers, setOfficers] = useState({});
  const [signals, setSignals] = useState({});
  const [liveEvents, setLiveEvents] = useState([]);

  const addLiveEvent = useCallback((type, data) => {
    setLiveEvents(prev => [{ id: Date.now(), type, data, timestamp: new Date() }, ...prev.slice(0, 49)]);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return undefined;

    const wsBase = process.env.REACT_APP_WS_URL || 'http://localhost:8080';

    const client = new Client({
      webSocketFactory: () => new SockJS(`${wsBase}/ws`),
      connectHeaders: { Authorization: `Bearer ${token}` },
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
    });

    client.onConnect = () => {
      setConnected(true);

      // Flush anything queued while disconnected
      eventQueueRef.current.forEach(({ destination, body }) => {
        client.publish({ destination, body: JSON.stringify(body) });
      });
      eventQueueRef.current = [];

      // --- Phase 1 (live now) ---
      client.subscribe('/topic/iot', (message) => {
        const payload = JSON.parse(message.body);
        setIotData(payload.sensors || []);
      });

      client.subscribe('/topic/buses', (message) => {
        const data = JSON.parse(message.body);
        setBuses(prev => ({ ...prev, [data.busId]: { ...prev[data.busId], ...data } }));
      });

      // --- Phase 2 (subscribed now, backend publishes later) ---
      client.subscribe('/topic/incidents/new', (message) => {
        const { incident } = JSON.parse(message.body);
        setIncidents(prev => {
          const exists = prev.find(i => i.id === incident.id);
          return exists ? prev : [incident, ...prev.slice(0, 49)];
        });
        addLiveEvent('incident', incident);
      });

      client.subscribe('/topic/incidents/updated', (message) => {
        const { incident } = JSON.parse(message.body);
        setIncidents(prev => prev.map(i => i.id === incident.id ? incident : i));
        addLiveEvent('incident_update', incident);
      });

      client.subscribe('/topic/alerts/new', (message) => {
        const { alert } = JSON.parse(message.body);
        setAlerts(prev => {
          const exists = prev.find(a => a.id === alert.id);
          return exists ? prev : [{ ...alert, _isNew: true }, ...prev.slice(0, 29)];
        });
        addLiveEvent('alert', alert);
      });

      client.subscribe('/topic/vehicles/location', (message) => {
        const data = JSON.parse(message.body);
        setVehicles(prev => ({ ...prev, [data.vehicleId]: { ...prev[data.vehicleId], ...data } }));
      });

      client.subscribe('/topic/vehicles/dispatched', (message) => {
        const { vehicle } = JSON.parse(message.body);
        addLiveEvent('dispatch', vehicle);
      });

      client.subscribe('/topic/vehicles/green-corridor', (message) => {
        addLiveEvent('green_corridor', JSON.parse(message.body));
      });

      client.subscribe('/topic/officers/location', (message) => {
        const data = JSON.parse(message.body);
        setOfficers(prev => ({ ...prev, [data.badge]: { ...prev[data.badge], ...data } }));
      });

      client.subscribe('/topic/signals/override', (message) => {
        const data = JSON.parse(message.body);
        setSignals(prev => ({ ...prev, [data.signalId]: data }));
        addLiveEvent('signal', data);
      });

      client.subscribe('/topic/announcements', (message) => {
        const { announcement } = JSON.parse(message.body);
        addLiveEvent('announcement', announcement);
      });

      client.subscribe('/topic/escalations', (message) => addLiveEvent('escalation', JSON.parse(message.body)));
      client.subscribe('/topic/clearances', (message) => addLiveEvent('clearance', JSON.parse(message.body)));
      client.subscribe('/topic/transport-notifications', (message) => addLiveEvent('transport', JSON.parse(message.body)));
    };

    client.onDisconnect = () => setConnected(false);
    client.onWebSocketClose = () => setConnected(false);
    client.onStompError = () => setConnected(false);

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
    };
  }, [user, addLiveEvent]);

  // Safe publish - queues if disconnected, flushed on next connect
  const emit = useCallback((event, data) => {
    const destination = `/app/${event}`;
    if (clientRef.current?.connected) {
      clientRef.current.publish({ destination, body: JSON.stringify(data) });
    } else {
      eventQueueRef.current.push({ destination, body: data });
    }
  }, []);

  const clearAlerts = useCallback(() => setAlerts([]), []);
  const markAlertsRead = useCallback(() => setAlerts(prev => prev.map(a => ({ ...a, _isNew: false }))), []);

  const unreadAlerts = alerts.filter(a => a._isNew).length;

  return (
    <SocketContext.Provider value={{
      socket: clientRef.current, connected,
      iotData, incidents, alerts, vehicles, buses, officers, signals, liveEvents,
      unreadAlerts, emit, clearAlerts, markAlertsRead,
      setIncidents,
    }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);