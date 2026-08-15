// frontend/src/contexts/VehicleContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const VehicleContext = createContext(null);
export const VehicleProvider = ({ children }) => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVehicles = useCallback(async () => {
    if (!user || !['emergency_services','admin','police'].includes(user.role)) return;
    try {
      const { data } = await api.get('/emergency/vehicles');
      const list = Array.isArray(data.data) ? data.data : [];
      // EmergencyVehicleResponse is flat (currentLat/currentLng/currentAddress) — normalize
      // into a currentLocation.coordinates shape so the merge/display logic in the pages
      // that consume this context (which expects that nested shape) works from first load,
      // not just after a live socket update fills it in.
      setVehicles(list.map(v => ({
        ...v,
        currentLocation: { address: v.currentAddress, coordinates: { lat: v.currentLat, lng: v.currentLng } },
      })));
    } catch (_) {}
    finally { setLoading(false); }
  }, [user]);

  useEffect(() => { fetchVehicles(); }, [fetchVehicles]);

  const updateVehicleLocation = useCallback((update) => {
    setVehicles(prev => prev.map(v =>
      v.vehicleId === update.vehicleId
        ? { ...v, currentLocation: { ...v.currentLocation, coordinates: { lat: update.lat, lng: update.lng } }, speed: update.speed, status: update.status || v.status }
        : v
    ));
  }, []);

  return (
    <VehicleContext.Provider value={{ vehicles, loading, fetchVehicles, updateVehicleLocation, setVehicles }}>
      {children}
    </VehicleContext.Provider>
  );
};
export const useVehicles = () => useContext(VehicleContext);