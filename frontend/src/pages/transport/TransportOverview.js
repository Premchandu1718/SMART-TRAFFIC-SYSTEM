// frontend/src/pages/transport/TransportOverview.js
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useBuses } from '../../contexts/BusContext';
import { useSocket } from '../../contexts/SocketContext';
import StatCard from '../../components/common/StatCard';
import AlertBanner from '../../components/common/AlertBanner';
import { SkeletonStats } from '../../components/common/LoadingSkeleton';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const TT = { background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:8, color:'var(--text-1)', fontSize:12 };

export default function TransportOverview() {
  const { buses, routes } = useBuses();
  const { buses: liveBuses } = useSocket();
  const [stats, setStats] = useState(null);
  const [passengerData, setPassengerData] = useState([]);
  const [liveStats, setLiveStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/transport/overview'),
      api.get('/buses/passengers/stats'),
    ]).then(([s, p]) => {
      // Every controller response is wrapped as { success, data: <body> } by
      // the backend's ApiResponseWrapper, so the real payload is one level
      // deeper than the axios response itself.
      setStats(s.data.data);
      setPassengerData(p.data.data?.data || []);
      setLiveStats(p.data.data?.live || null);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonStats count={7} />;

  // Live bus status distribution
  const liveBusList = buses.map(b => {
    const live = liveBuses[b.busId];
    return live ? { ...b, currentPassengers: live.passengers || b.currentPassengers } : b;
  });

  // Backend BusStatus enum serializes as e.g. "ACTIVE" — compare case-insensitively
  // so this keeps working regardless of casing.
  const statusOf = (b) => (b.status || '').toLowerCase();

  const statusDist = [
    { name: 'Active',      value: liveBusList.filter(b => statusOf(b) === 'active').length,      fill: '#10b981' },
    { name: 'Maintenance', value: liveBusList.filter(b => statusOf(b) === 'maintenance').length, fill: '#f59e0b' },
    { name: 'Breakdown',   value: liveBusList.filter(b => statusOf(b) === 'breakdown').length,   fill: '#f43f5e' },
    { name: 'Inactive',    value: liveBusList.filter(b => statusOf(b) === 'inactive').length,    fill: '#4a5a7a' },
  ].filter(d => d.value > 0);

  // Per-route on-time simulation
  const routePerf = routes.map(r => ({
    name: r.name?.split('→')[0]?.trim() || r.routeId,
    onTime: Math.round(80 + Math.random() * 18),
    delayed: Math.round(2 + Math.random() * 15),
    buses: r.assignedBuses?.length || 0,
  }));

  const totalPassengersNow = liveStats?.totalPassengers ?? liveBusList.reduce((a, b) => a + (b.currentPassengers || 0), 0);
  const revenueTodayValue = stats?.revenueToday ?? liveStats?.totalRevenue ?? totalPassengersNow * 22;

  return (
    <div className="page stagger">
      <AlertBanner />
      <div className="page-header">
        <div><h1 className="page-title">📋 Transport Overview</h1><p className="page-sub">Fleet performance and passenger analytics dashboard</p></div>
      </div>

      {/* KPI Row 1 */}
      <div className="g4">
        <StatCard title="Total Buses"      value={stats?.totalBuses ?? buses.length}               icon="🚌" color="var(--primary)" />
        <StatCard title="Active Now"       value={stats?.activeBuses ?? liveBusList.filter(b=>statusOf(b)==='active').length} icon="🟢" color="var(--success)" subtitle="On the road" />
        <StatCard title="On-Time %"        value={`${stats?.onTimePercentage ?? 88}%`}              icon="⏱" color="var(--success)" trend={2} trendLabel="vs yesterday" />
        <StatCard title="Maintenance"      value={liveBusList.filter(b=>statusOf(b)==='maintenance').length} icon="🔧" color="var(--warning)" />
      </div>

      {/* KPI Row 2 */}
      <div className="g3">
        <StatCard title="Passengers Now"   value={totalPassengersNow}                               icon="👥" color="var(--info)" subtitle="Across all buses" />
        <StatCard title="Routes Operating" value={stats?.activeRoutes ?? routes.length}             icon="🗺️" color="var(--secondary)" />
        <StatCard title="Revenue Today"    value={`₹${Math.round(revenueTodayValue).toLocaleString()}`} icon="💰" color="#10b981" />
      </div>

      {/* Charts row 1 */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:'1.1rem' }}>
        <div className="card">
          <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.82rem', color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:'1.25rem' }}>
            Passenger Count — Last 24 Hours
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={passengerData}>
              <defs>
                <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00e5ff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="hour" tick={{ fill:'var(--text-3)', fontSize:11 }} interval={2} />
              <YAxis tick={{ fill:'var(--text-3)', fontSize:11 }} />
              <Tooltip contentStyle={TT} />
              <Line type="monotone" dataKey="passengers" stroke="#00e5ff" strokeWidth={2} dot={false} name="Passengers" />
              <Line type="monotone" dataKey="load" stroke="#7c3aed" strokeWidth={2} dot={false} name="Load %" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.82rem', color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:'1.25rem' }}>
            Bus Status Distribution
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={statusDist} cx="50%" cy="50%" outerRadius={85} dataKey="value"
                label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                {statusDist.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Pie>
              <Tooltip contentStyle={TT} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="card">
        <div style={{ fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.82rem', color:'var(--text-2)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:'1.25rem' }}>
          On-Time vs Delayed — Per Route
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={routePerf} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
            <XAxis type="number" tick={{ fill:'var(--text-3)', fontSize:11 }} />
            <YAxis type="category" dataKey="name" tick={{ fill:'var(--text-3)', fontSize:11 }} width={120} />
            <Tooltip contentStyle={TT} />
            <Legend />
            <Bar dataKey="onTime" fill="#10b981" radius={[0,4,4,0]} name="On-Time %" />
            <Bar dataKey="delayed" fill="#f43f5e" radius={[0,4,4,0]} name="Delayed %" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top 5 busiest routes table */}
      <div className="card" style={{ padding:0 }}>
        <div className="card-header">Top Busiest Routes</div>
        <div className="table-wrap" style={{ border:'none' }}>
          <table>
            <thead><tr><th>Route</th><th>Buses</th><th>Passengers/hr</th><th>On-Time %</th><th>Status</th></tr></thead>
            <tbody>
              {routePerf.slice(0,5).map((r, i) => (
                <tr key={i}>
                  <td style={{ fontWeight:600 }}>{r.name}</td>
                  <td style={{ fontFamily:'var(--font-mono)' }}>{r.buses}</td>
                  <td style={{ fontFamily:'var(--font-mono)' }}>{Math.round(200 + Math.random()*400)}</td>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <div style={{ flex:1, height:6, borderRadius:3, background:'var(--bg-surface)' }}>
                        <div style={{ height:'100%', width:`${r.onTime}%`, background:r.onTime>=90?'var(--success)':r.onTime>=80?'var(--warning)':'var(--danger)', borderRadius:3 }} />
                      </div>
                      <span style={{ fontFamily:'var(--font-mono)', fontSize:'0.78rem', color:r.onTime>=90?'var(--success)':'var(--warning)', fontWeight:700 }}>{r.onTime}%</span>
                    </div>
                  </td>
                  <td><span style={{ color:'var(--success)', fontWeight:700, fontSize:'0.75rem' }}>OPERATING</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
