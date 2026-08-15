// frontend/src/pages/police/PoliceCommandCenter.js
import React, { useState, useEffect } from 'react';
import { useSocket } from '../../contexts/SocketContext';
import { useIncidents } from '../../contexts/IncidentContext';
import { useVehicles } from '../../contexts/VehicleContext';
import StatCard from '../../components/common/StatCard';
import LeafletMap from '../../components/common/LeafletMap';
import IncidentForm from '../../components/common/IncidentForm';
import AlertBanner from '../../components/common/AlertBanner';
import api from '../../services/api';
import { timeAgo, titleCase, severityColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function PoliceCommandCenter() {
  const { iotData, liveEvents, vehicles: liveVehicles, officers: liveOfficers } = useSocket();
  const { activeIncidents } = useIncidents();
  const { vehicles } = useVehicles();
  const [stats, setStats] = useState(null);
  const [officers, setOfficers] = useState([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api.get('/police/overview').then(r => setStats(r.data.data)).catch(() => {});
    api.get('/police/officers').then(r => setOfficers(Array.isArray(r.data.data) ? r.data.data : [])).catch(() => {});
  }, []);

  const liveOfficerList = officers.map(o => {
    const live = liveOfficers[o.badge];
    return live ? { ...o, currentLocation: { lat: live.lat, lng: live.lng } } : o;
  });

  const liveVehicleList = vehicles.map(v => {
    const live = liveVehicles[v.vehicleId];
    return live ? { ...v, currentLocation: { ...v.currentLocation, coordinates: { lat: live.lat, lng: live.lng } }, speed: live.speed } : v;
  });

  return (
    <div className="page stagger">
      <AlertBanner />
      <div className="page-header">
        <div><h1 className="page-title">🚔 Command Center</h1><p className="page-sub">Hyderabad Traffic Police — Real-time Operations</p></div>
        <button className="btn btn-danger" onClick={() => setShowForm(true)}>⚠️ Report Incident</button>
      </div>

      <div className="g4">
        <StatCard title="Active Incidents" value={stats?.activeIncidents ?? activeIncidents.length} icon="⚠️" color="var(--danger)" />
        <StatCard title="Officers On Duty" value={stats?.officersOnDuty ?? officers.filter(o => ['AVAILABLE','RESPONDING','ON_SCENE'].includes(o.status)).length} icon="👮" color="var(--info)" />
        <StatCard title="Resolved Today" value={stats?.resolvedToday ?? 0} icon="✅" color="var(--success)" />
        <StatCard title="Severe Zones" value={iotData.filter(d => d.metrics?.congestionLevel === 'severe').length} icon="🔴" color="var(--danger)" subtitle="Need attention" />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:'1.1rem' }}>
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div className="card-header">Live City Map <span style={{ color:'var(--success)', fontSize:'0.72rem' }}>● LIVE</span></div>
          <LeafletMap sensors={iotData} incidents={activeIncidents} vehicles={liveVehicleList} officers={liveOfficerList} height="440px" />
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div className="card" style={{ padding:0, flex:1 }}>
            <div className="card-header">Active Incidents <span style={{ color:'var(--text-3)' }}>{activeIncidents.length}</span></div>
            <div style={{ maxHeight:200, overflowY:'auto' }}>
              {activeIncidents.length === 0
                ? <div className="empty-state" style={{ padding:'1.25rem' }}><div className="icon">✅</div><p style={{ fontSize:'0.8rem' }}>All clear</p></div>
                : activeIncidents.slice(0, 6).map(inc => (
                  <div key={inc.id} style={{ padding:'0.65rem 1rem', borderBottom:'1px solid var(--border)', borderLeft:`3px solid ${severityColor(inc.severity)}` }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:2 }}>
                      <span style={{ fontWeight:700, fontSize:'0.82rem' }}>{titleCase(inc.type)}</span>
                      <span style={{ fontSize:'0.7rem', color:'var(--text-3)' }}>{timeAgo(inc.createdAt)}</span>
                    </div>
                    <div style={{ fontSize:'0.75rem', color:'var(--text-2)' }}>📍 {inc.location?.name}</div>
                  </div>
                ))
              }
            </div>
          </div>

          <div className="card" style={{ padding:0 }}>
            <div className="card-header">Live Event Feed</div>
            <div style={{ maxHeight:170, overflowY:'auto' }}>
              {liveEvents.length === 0
                ? <div style={{ padding:'0.75rem 1rem', color:'var(--text-3)', fontSize:'0.8rem' }}>Waiting for events…</div>
                : liveEvents.slice(0, 8).map(e => (
                  <div key={e.id} style={{ padding:'0.5rem 1rem', borderBottom:'1px solid var(--border)', fontSize:'0.78rem' }}>
                    <span style={{ color:'var(--primary)', marginRight:6 }}>
                      {e.type === 'incident' ? '⚠️' : e.type === 'dispatch' ? '🚑' : e.type === 'signal' ? '🚦' : '📢'}
                    </span>
                    <span style={{ color:'var(--text-2)' }}>{timeAgo(e.timestamp)}</span>
                    <div style={{ color:'var(--text-1)', marginTop:1 }}>
                      {e.data?.title || e.data?.location?.name || e.data?.signalId || 'System event'}
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      </div>

      {iotData.filter(s => ['severe','heavy'].includes(s.metrics?.congestionLevel)).length > 0 && (
        <div className="card">
          <div className="card-header" style={{ marginBottom:'1rem' }}>🔴 Critical Traffic Points</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:'0.75rem' }}>
            {iotData.filter(s => ['severe','heavy'].includes(s.metrics?.congestionLevel)).slice(0, 6).map(s => (
              <div key={s.sensorId} style={{ padding:'0.85rem', background:'var(--danger-dim)', borderRadius:10, border:'1px solid rgba(244,63,94,0.2)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                  <span style={{ fontWeight:700, fontSize:'0.82rem' }}>{s.location?.name}</span>
                  <span className={`badge badge-${s.metrics.congestionLevel}`}>{s.metrics.congestionLevel}</span>
                </div>
                <div style={{ fontSize:'0.75rem', color:'var(--text-2)', marginBottom:'0.5rem' }}>
                  🚗 {s.metrics.vehicleCount} · ⚡ {s.metrics.averageSpeed} km/h · ⏱ {s.metrics.waitTime}s
                </div>
                <button className="btn btn-sm btn-ghost" style={{ width:'100%', justifyContent:'center', fontSize:'0.75rem' }} onClick={() => toast.success(`Signal at ${s.sensorId} overridden to GREEN`)}>
                  🟢 Override Signal
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showForm && <IncidentForm onSuccess={() => setShowForm(false)} onCancel={() => setShowForm(false)} />}
    </div>
  );
}