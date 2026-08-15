// frontend/src/hooks/useApi.js
import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export const useApi = (url, { auto = true, deps = [] } = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(auto);
  const [error, setError] = useState(null);

  const fetch = useCallback(async (overrideUrl) => {
    setLoading(true); setError(null);
    try {
      const { data: res } = await api.get(overrideUrl || url);
      setData(res);
      return res;
    } catch (err) {
      const msg = err.response?.data?.error || err.message;
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, [url]); // eslint-disable-line

  useEffect(() => { if (auto && url) fetch(); }, [url, auto, ...deps]); // eslint-disable-line

  const mutate = useCallback(async (method, mutUrl, body) => {
    try {
      const { data: res } = await api[method](mutUrl, body);
      return res;
    } catch (err) {
      const msg = err.response?.data?.error || err.message;
      toast.error(msg);
      throw err;
    }
  }, []);

  return { data, loading, error, refetch: fetch, mutate };
};

export const useTrafficData = () => {
  const { useSocket } = require('../contexts/SocketContext');
  const { iotData } = useSocket();
  const liveSummary = iotData.length > 0 ? {
    totalSensors: iotData.length,
    severe:   iotData.filter(d => d.metrics?.congestionLevel === 'severe').length,
    heavy:    iotData.filter(d => d.metrics?.congestionLevel === 'heavy').length,
    moderate: iotData.filter(d => d.metrics?.congestionLevel === 'moderate').length,
    free:     iotData.filter(d => d.metrics?.congestionLevel === 'free').length,
    avgSpeed: Math.round(iotData.reduce((a, d) => a + (d.metrics?.averageSpeed || 0), 0) / iotData.length),
  } : null;
  return { iotData, liveSummary };
};
