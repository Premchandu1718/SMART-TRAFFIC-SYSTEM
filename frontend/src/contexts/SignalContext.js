// frontend/src/contexts/SignalContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const SignalContext = createContext(null);
export const SignalProvider = ({ children }) => {
  const { user } = useAuth();
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSignals = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/signals');
      setSignals(Array.isArray(data.data) ? data.data : []);
    } catch (_) {}
    finally { setLoading(false); }
  }, [user]);

  useEffect(() => { fetchSignals(); }, [fetchSignals]);

  const applyOverride = useCallback((update) => {
    setSignals(prev => prev.map(s =>
      s.signalId === update.signalId
        ? { ...s, currentPhase: update.phase, isOverridden: true, overrideReason: update.reason }
        : s
    ));
  }, []);

  return (
    <SignalContext.Provider value={{ signals, loading, fetchSignals, applyOverride, setSignals }}>
      {children}
    </SignalContext.Provider>
  );
};
export const useSignals = () => useContext(SignalContext);