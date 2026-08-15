// frontend/src/pages/police/PoliceAnalytics.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import StatCard from '../../components/common/StatCard';
import { useSocket } from '../../contexts/SocketContext';

const TOOLTIP_STYLE = { background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text-1)', fontSize:12 };

export default function PoliceAnalytics() {
  const { iotData } = useSocket();
  const [stats, setStats] = useState(null);
  const [period, setPeriod] = useState('24h');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/traffic/stats?period=${period}`).then(r => setStats(r.data.data)).catch(() => {}).finally(() => setLoading(false));
  }, [period]);

  const hourly = (stats?.hourly || []).map(h => ({
    hour: `${h.hour}:00`,
    speed: Math.round(h.avgSpeed || 0),
    vehicles: Math.round(h.avgVehicles || 0),
    congestion: Math.round(h.avgCongestion || 0),
  }));

  const distData = Object.entries(stats?.congestionDistribution || {})
    .map(([name, count]) => ({ name: name.charAt(0) + name.slice(1).toLowerCase(), value: count }));
  const DIST_COLORS = ['#10b981','#f59e0b','#f97316','#f43f5e'];

  const avgSpeed = iotData.length ? Math.round(iotData.reduce((a,d)=>a+(d.metrics?.averageSpeed||0),0)/iotData.length) : 0;
  const avgCongestion = iotData.length ? Math.round(iotData.reduce((a,d)=>a+(d.metrics?.congestionScore||0),0)/iotData.length) : 0;

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">📊 Traffic Analytics</h1><p className="page-sub">Historical patterns and performance metrics</p></div>
        <div style={{ display:'flex', gap:'0.4rem' }}>
          {['1h','24h','7d'].map(p => <button key={p} className={`btn btn-sm ${period===p?'btn-primary':'btn-ghost'}`} onClick={()=>setPeriod(p)}>{p}</button>)}
        </div>
      </div>

      <div className="g4">
        <StatCard title="Live Avg Speed" value={`${avgSpeed} km/h`} icon="⚡" color="var(--primary)" />
        <StatCard title="Congestion Score" value={avgCongestion} icon="📊" color={avgCongestion>60?'var(--danger)':avgCongestion>30?'var(--warning)':'var(--success)'} subtitle="City average" />
        <StatCard title="Severe Zones" value={iotData.filter(d=>d.metrics?.congestionLevel==='severe').length} icon="🔴" color="var(--danger)" />
        <StatCard title="Free Flow" value={iotData.filter(d=>d.metrics?.congestionLevel==='free').length} icon="🟢" color="var(--success)" />
      </div>

      {loading ? <div className="loading-block"><div className="spinner" /><span>Loading analytics…</span></div> : (
        <div style={{ display:'flex', flexDirection:'column', gap:'1.1rem' }}>
          <div className="card">
            <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.855rem', marginBottom:'1.25rem', color:'var(--text-2)' }}>SPEED & CONGESTION OVER TIME</div>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={hourly}>
                <defs>
                  <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00e5ff" stopOpacity={0.3}/><stop offset="95%" stopColor="#00e5ff" stopOpacity={0}/></linearGradient>
                  <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/><stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="hour" tick={{ fill:'var(--text-3)', fontSize:11 }} />
                <YAxis tick={{ fill:'var(--text-3)', fontSize:11 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend />
                <Area type="monotone" dataKey="speed" stroke="#00e5ff" fill="url(#sg)" strokeWidth={2} name="Avg Speed (km/h)" />
                <Area type="monotone" dataKey="congestion" stroke="#f43f5e" fill="url(#cg)" strokeWidth={2} name="Congestion Score" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="g2">
            <div className="card">
              <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.855rem', marginBottom:'1.25rem', color:'var(--text-2)' }}>VEHICLE VOLUME BY HOUR</div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={hourly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="hour" tick={{ fill:'var(--text-3)', fontSize:10 }} />
                  <YAxis tick={{ fill:'var(--text-3)', fontSize:10 }} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="vehicles" fill="#7c3aed" radius={[4,4,0,0]} name="Vehicles" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.855rem', marginBottom:'1.25rem', color:'var(--text-2)' }}>CONGESTION DISTRIBUTION</div>
              {distData.length === 0 ? (
                <div className="empty-state" style={{ height:220 }}><div className="icon">📊</div><p style={{ fontSize:'0.82rem' }}>Collecting data…</p></div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={distData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                      {distData.map((_, i) => <Cell key={i} fill={DIST_COLORS[i % DIST_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}