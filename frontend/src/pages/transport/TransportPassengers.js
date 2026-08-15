/* eslint-disable no-unused-vars */
// frontend/src/pages/transport/TransportPassengers.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useBuses } from '../../contexts/BusContext';
import { useSocket } from '../../contexts/SocketContext';
import StatCard from '../../components/common/StatCard';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts';

const TT = { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-1)', fontSize: 12 };

export default function TransportPassengers() {
  const { buses } = useBuses();
  const { buses: liveBuses } = useSocket();
  const [data, setData]   = useState([]);
  const [live, setLive]   = useState({ totalPassengers: 0, totalRevenue: 0, activeBuses: 0, overallLoad: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/buses/passengers/stats')
      .then(r => { setData(Array.isArray(r.data.data?.data) ? r.data.data.data : []); setLive(r.data.data?.live || {}); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const liveBusList = buses.map(b => {
    const lv = liveBuses[b.busId];
    const passengers = lv?.passengers ?? b.currentPassengers ?? 0;
    const capacity   = b.capacityTotal || 52;
    const pct        = Math.min(100, Math.round((passengers / capacity) * 100));
    return { ...b, passengers, capacity, pct };
  }).filter(b => b.status === 'ACTIVE');

  const currentHour = new Date().getHours();
  const peakHours   = data.filter(d => d.isPeak);
  const avgLoad     = data.length ? Math.round(data.reduce((a, d) => a + d.load, 0) / data.length) : 0;

  if (loading) return <div className="loading-block"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">👥 Passenger Analytics</h1>
          <p className="page-sub">Live ridership from {live.activeBuses} active buses · Updated in real time</p>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--text-2)', padding: '0.4rem 0.8rem', background: 'var(--bg-surface)', borderRadius: 8 }}>
          🕐 {String(currentHour).padStart(2, '0')}:00 now
        </div>
      </div>

      <div className="g4">
        <StatCard title="Passengers Right Now" value={live.totalPassengers || 0}                         icon="👥" color="var(--primary)"  subtitle={`Across ${live.activeBuses} buses`} />
        <StatCard title="Revenue Today"         value={`₹${(live.totalRevenue || 0).toLocaleString()}`}  icon="💰" color="var(--success)"  subtitle="@ ₹22 avg fare" />
        <StatCard title="Overall Occupancy"     value={`${live.overallLoad || avgLoad}%`}                icon="📊" color={avgLoad >= 70 ? 'var(--warning)' : 'var(--info)'} subtitle={`${live.totalCapacity || 0} total seats`} />
        <StatCard title="Peak Hours Today"      value={peakHours.length}                                 icon="⚡" color="var(--warning)"  subtitle="Hours above 70% load" />
      </div>

      <div className="card">
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Passenger Count & Occupancy Load — Today</span>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem' }}>
            <span style={{ color: '#00e5ff' }}>━ Passengers</span>
            <span style={{ color: '#f59e0b' }}>━ Load %</span>
            <span style={{ color: 'var(--danger)', opacity: 0.6 }}>┊ Peak hours</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="passg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#00e5ff" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="loadg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="hour" tick={{ fill: 'var(--text-3)', fontSize: 11 }} interval={2} />
            <YAxis tick={{ fill: 'var(--text-3)', fontSize: 11 }} />
            <Tooltip contentStyle={TT} />
            <ReferenceLine x={`${String(currentHour).padStart(2,'0')}:00`} stroke="var(--primary)" strokeDasharray="4 2" label={{ value: 'NOW', fill: 'var(--primary)', fontSize: 10 }} />
            <Area type="monotone" dataKey="passengers" stroke="#00e5ff" fill="url(#passg)" strokeWidth={2} name="Passengers" />
            <Area type="monotone" dataKey="load"       stroke="#f59e0b" fill="url(#loadg)" strokeWidth={2} name="Load %" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1.25rem' }}>
          Revenue by Hour (₹)
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="hour" tick={{ fill: 'var(--text-3)', fontSize: 11 }} interval={2} />
            <YAxis tick={{ fill: 'var(--text-3)', fontSize: 11 }} />
            <Tooltip contentStyle={TT} formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']} />
            <Bar dataKey="revenue" radius={[4, 4, 0, 0]} name="Revenue ₹">
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.isCurrent ? 'var(--primary)' : entry.isPeak ? '#f59e0b' : '#10b981'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.72rem', color: 'var(--text-3)', marginTop: '0.6rem', justifyContent: 'center' }}>
          <span><span style={{ color: 'var(--primary)' }}>■</span> Current hour</span>
          <span><span style={{ color: '#f59e0b' }}>■</span> Peak hours</span>
          <span><span style={{ color: '#10b981' }}>■</span> Off-peak</span>
        </div>
      </div>

      {liveBusList.length > 0 && (
        <div className="card">
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1rem' }}>
            Live Bus Occupancy
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.75rem' }}>
            {liveBusList.map(b => {
              const barColor = b.pct >= 80 ? 'var(--danger)' : b.pct >= 60 ? 'var(--warning)' : 'var(--success)';
              return (
                <div key={b.busId} style={{ padding: '0.85rem', background: 'var(--bg-surface)', borderRadius: 10, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>🚌 {b.busId}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: barColor, fontSize: '0.875rem' }}>{b.pct}%</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-2)', marginBottom: '0.5rem' }}>
                    {b.passengers} / {b.capacity} passengers
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: 'var(--bg-hover)' }}>
                    <div style={{ height: '100%', width: `${b.pct}%`, borderRadius: 3, background: barColor, transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}