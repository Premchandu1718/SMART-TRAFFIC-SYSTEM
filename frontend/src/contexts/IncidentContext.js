// frontend/src/contexts/IncidentContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const IncidentContext = createContext(null);
export const IncidentProvider = ({ children }) => {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [activeIncidents, setActiveIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchActive = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/incidents/active');
      setActiveIncidents(Array.isArray(data.data) ? data.data : []);
    } catch (_) {}
    finally { setLoading(false); }
  }, [user]);

  const fetchAll = useCallback(async (params = {}) => {
    if (!user) return;
    try {
      const q = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([,v]) => v)));
      const { data } = await api.get(`/incidents?${q}&limit=50`);
      setIncidents(Array.isArray(data.data?.data) ? data.data.data : []);
    } catch (_) {}
  }, [user]);

  useEffect(() => { fetchActive(); }, [fetchActive]);

  const addIncident = useCallback((inc) => {
    setIncidents(prev => {
      const exists = prev.find(i => i.id === inc.id);
      return exists ? prev : [inc, ...prev];
    });
    setActiveIncidents(prev => {
      const exists = prev.find(i => i.id === inc.id);
      return exists ? prev : [inc, ...prev];
    });
  }, []);

  const updateIncidentLocal = useCallback((updated) => {
    setIncidents(prev => prev.map(i => i.id === updated.id ? updated : i));
    setActiveIncidents(prev => {
      const resolved = ['RESOLVED','ARCHIVED','FALSE_ALARM','REPORT_FILED'].includes(updated.status);
      if (resolved) return prev.filter(i => i.id !== updated.id);
      return prev.map(i => i.id === updated.id ? updated : i);
    });
  }, []);

  return (
    <IncidentContext.Provider value={{
      incidents, activeIncidents, loading,
      fetchActive, fetchAll, addIncident, updateIncidentLocal, setIncidents,
    }}>
      {children}
    </IncidentContext.Provider>
  );
};
export const useIncidents = () => useContext(IncidentContext);