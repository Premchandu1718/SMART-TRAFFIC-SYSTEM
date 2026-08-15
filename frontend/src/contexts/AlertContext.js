// frontend/src/contexts/AlertContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const AlertContext = createContext(null);
export const AlertProvider = ({ children }) => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    if (!user) return;
    api.get('/citizen/alerts').then(r => setAlerts(Array.isArray(r.data.data) ? r.data.data : [])).catch(() => {});
  }, [user]);

  const addAlert = useCallback((alert) => {
    setAlerts(prev => {
      const exists = prev.find(a => a.id === alert.id);
      return exists ? prev : [alert, ...prev.slice(0, 29)];
    });
  }, []);

  return (
    <AlertContext.Provider value={{ alerts, setAlerts, addAlert }}>
      {children}
    </AlertContext.Provider>
  );
};
export const useAlerts = () => useContext(AlertContext);