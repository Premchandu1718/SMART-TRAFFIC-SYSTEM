// frontend/src/pages/citizen/CitizenHome.js
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSocket } from '../../contexts/SocketContext';
import { useAuth } from '../../contexts/AuthContext';
import StatCard from '../../components/common/StatCard';
import WeatherWidget from '../../components/common/WeatherWidget';
import AlertBanner from '../../components/common/AlertBanner';
import LeafletMap from '../../components/common/LeafletMap';
import api from '../../services/api';
import { timeAgo, titleCase } from '../../utils/helpers';

export default function CitizenHome() {
  const { user } = useAuth();
  const { iotData, incidents, alerts } = useSocket();
  const [nearbyIncidents, setNearbyIncidents] = useState([]);

  useEffect(() => {
    api.get('/citizen/nearby-incidents').then(r => setNearbyIncidents(Array.isArray(r.data.data) ? r.data.data : [])).catch(() => {});
  }, []);

  const liveSummary = iotData.length > 0 ? {
    avgSpeed: Math.round(iotData.reduce((a,d) => a + (d.metrics?.averageSpeed||0), 0) / iotData.length),
    severe: iotData.filter(d => d.metrics?.congestionLevel === 'severe').length,
    free: iotData.filter(d => d.metrics?.congestionLevel === 'free').length,
  } : { avgSpeed: '--', severe: 0, free: 0 };

  const activeAlerts = alerts.filter(a => a.isActive !== false).length;
  const allIncidents = [...incidents, ...nearbyIncidents].filter((v,i,a) => a.findIndex(t => t.id === v.id) === i).slice(0,8);

  const QUICK_ACTIONS = [
    { to:'/citizen/routes',  icon:'🧭', label:'Plan Route',    desc:'Route with real-time traffic', color:'#00e5ff' },
    { to:'/citizen/tickets', icon:'🎫', label:'Book Ticket',   desc:'Bus & metro tickets',           color:'#10b981' },
    { to:'/citizen/parking', icon:'🅿️', label:'Find Parking',  desc:'Available slots near you',     color:'#f59e0b' },
    { to:'/citizen/buses',   icon:'🚌', label:'Track Bus',     desc:'Live bus locations & ETA',      color:'#7c3aed' },
  ];

  const INC_ICONS = { ACCIDENT:'💥', BREAKDOWN:'🔧', ROAD_CLOSURE:'🚧', FLOODING:'🌊', FIRE:'🔥', MEDICAL:'🏥', OTHER:'⚠️' };
  const SEV_COLOR = { CRITICAL:'var(--danger)', HIGH:'var(--c-heavy)', MEDIUM:'var(--warning)', LOW:'var(--success)' };

  return (
    <div className="page stagger">
      <AlertBanner />

      <div className="page-header">
        <div>
          <h1 className="page-title">Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-sub">Here's what's happening in Hyderabad right now</p>
        </div>
      </div>

      <div className="g4">
        <StatCard title="Avg City Speed" value={`${liveSummary.avgSpeed} km/h`} icon="⚡" color="var(--primary)" subtitle="Real-time average" />
        <StatCard title="Active Incidents" value={allIncidents.filter(i => !['RESOLVED','ARCHIVED'].includes(i.status)).length} icon="⚠️" color="var(--warning)" subtitle="In your area" />
        <StatCard title="Critical Zones" value={liveSummary.severe} icon="🔴" color="var(--danger)" subtitle="Severe congestion" />
        <StatCard title="System Alerts" value={activeAlerts} icon="🔔" color="var(--info)" subtitle="Active alerts" />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 280px', gap:'1.1rem' }}>
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div className="card-header">Live City Map <span style={{ color:'var(--success)', fontSize:'0.72rem' }}>● LIVE</span></div>
          <LeafletMap sensors={iotData} incidents={allIncidents} height="360px" />
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <WeatherWidget />
          <Link to="/citizen/alerts" className="btn btn-danger" style={{ justifyContent:'center', padding:'0.65rem' }}>
            ⚠️ Report an Issue
          </Link>
        </div>
      </div>

      <div className="g4">
        {QUICK_ACTIONS.map(a => (
          <Link key={a.to} to={a.to} style={{ textDecoration:'none' }}>
            <div className="card" style={{ cursor:'pointer', borderColor:`${a.color}20`, transition:'all 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = a.color}
              onMouseLeave={e => e.currentTarget.style.borderColor = `${a.color}20`}>
              <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                <div style={{ width:44, height:44, borderRadius:12, background:`${a.color}18`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem', flexShrink:0 }}>{a.icon}</div>
                <div>
                  <div style={{ fontWeight:700, fontSize:'0.9rem' }}>{a.label}</div>
                  <div style={{ fontSize:'0.75rem', color:'var(--text-2)', marginTop:1 }}>{a.desc}</div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="card" style={{ padding:0 }}>
        <div className="card-header">Nearby Incidents <span style={{ color:'var(--text-3)' }}>{allIncidents.filter(i => !['RESOLVED','ARCHIVED'].includes(i.status)).length} active</span></div>
        {allIncidents.filter(i => !['RESOLVED','ARCHIVED'].includes(i.status)).length === 0 ? (
          <div className="empty-state"><div className="icon">✅</div><p>No active incidents nearby</p></div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column' }}>
            {allIncidents.filter(i => !['RESOLVED','ARCHIVED'].includes(i.status)).map((inc, i) => (
              <div key={inc.id || i} style={{ display:'flex', alignItems:'center', gap:'0.75rem', padding:'0.8rem 1.25rem', borderBottom:'1px solid var(--border)', borderLeft:`4px solid ${SEV_COLOR[inc.severity] || 'var(--border)'}` }}>
                <span style={{ fontSize:'1.3rem' }}>{INC_ICONS[inc.type] || '⚠️'}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600, fontSize:'0.855rem' }}>{titleCase(inc.type)} — {inc.location?.name}</div>
                  <div style={{ fontSize:'0.75rem', color:'var(--text-2)', marginTop:2 }}>{inc.description || 'No details available'}</div>
                </div>
                <div style={{ textAlign:'right', flexShrink:0 }}>
                  <span style={{ color:SEV_COLOR[inc.severity], fontWeight:700, fontSize:'0.72rem', textTransform:'uppercase' }}>{inc.severity}</span>
                  <div style={{ fontSize:'0.7rem', color:'var(--text-3)', marginTop:2 }}>{timeAgo(inc.createdAt)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}