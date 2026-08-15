// frontend/src/contexts/BusContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const BusContext = createContext(null);
export const BusProvider = ({ children }) => {
  const { user } = useAuth();
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBuses = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/buses');
      setBuses(Array.isArray(data.data) ? data.data : []);
    } catch (_) {}
    finally { setLoading(false); }
  }, [user]);

  const fetchRoutes = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/buses/routes');
      setRoutes(Array.isArray(data.data) ? data.data : []);
    } catch (_) {}
  }, [user]);

  useEffect(() => {
    fetchBuses();
    fetchRoutes();
  }, [fetchBuses, fetchRoutes]);

  const updateBusLocation = useCallback((update) => {
    setBuses(prev => prev.map(b =>
      b.busId === update.busId
        ? { ...b, currentLocation: { lat: update.lat, lng: update.lng }, currentSpeed: update.speed, currentPassengers: update.passengers, nextStop: update.nextStop }
        : b
    ));
  }, []);

  return (
    <BusContext.Provider value={{ buses, routes, loading, fetchBuses, fetchRoutes, updateBusLocation, setBuses }}>
      {children}
    </BusContext.Provider>
  );
};
export const useBuses = () => useContext(BusContext);