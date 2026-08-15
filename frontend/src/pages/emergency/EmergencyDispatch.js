/* eslint-disable no-unused-vars */
// frontend/src/pages/emergency/EmergencyDispatch.js
import React, { useState } from 'react';
import { useVehicles } from '../../contexts/VehicleContext';
import { useIncidents } from '../../contexts/IncidentContext';
import { useSocket } from '../../contexts/SocketContext';
import LeafletMap from '../../components/common/LeafletMap';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { timeAgo, severityColor } from '../../utils/helpers';

const SEV_ORDER = { CRITICAL:0, HIGH:1, MEDIUM:2, LOW:3 };
const V_ICONS = { AMBULANCE:'🚑', FIRE_TRUCK:'🚒', POLICE_CAR:'🚔', RESCUE_UNIT:'🚁' };
const STATUS_COLOR = { AVAILABLE:'var(--success)', DISPATCHED:'var(--warning)', EN_ROUTE:'var(--danger)', ON_SCENE:'var(--danger)', RETURNING:'var(--info)', OFFLINE:'var(--text-3)' };

export default function EmergencyDispatch() {
  const { vehicles, updateVehicleLocation } = useVehicles();
  const { activeIncidents } = useIncidents();
  const { vehicles: liveVehicles, liveEvents } = useSocket();
  const [selected, setSelected] = useState({ incident: null, vehicle: null });
  const [dispatching, setDispatching] = useState(false);

  const liveVehicleList = vehicles.map(v => {
    const live = liveVehicles[v.vehicleId];
    return live ? { ...v, currentLocation: { ...v.currentLocation, coordinates: { lat:live.lat, lng:live.lng } }, speed:live.speed, status:live.status||v.status } : v;
  });

  const sortedIncidents = [...activeIncidents].sort((a,b) => (SEV_ORDER[a.severity]??9)-(SEV_ORDER[b.severity]??9));
  const availableVehicles = liveVehicleList.filter(v => v.status === 'AVAILABLE');

  const dispatch = async () => {
    if (!selected.incident || !selected.vehicle) return toast.error('Select both an incident and a vehicle');
    setDispatching(true);
    try {
      await api.post('/emergency/dispatch', { vehicleId: selected.vehicle.vehicleId, incidentId: selected.incident.id });
      toast.success(`${V_ICONS[selected.vehicle.type]} ${selected.vehicle.callSign} dispatched!`);
      setSelected({ incident:null, vehicle:null });
    } catch (err) { toast.error(err.response?.data?.error || 'Dispatch failed'); }
    finally { setDispatching(false); }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🚨 Emergency Dispatch</h1><p className="page-sub">{availableVehicles.length} units available · {activeIncidents.length} active incidents</p></div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'340px 1fr', gap:'1.1rem' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div className="card" style={{ padding:0 }}>
            <div className="card-header">Incident Queue <span style={{ color:'var(--text-3)' }}>{sortedIncidents.length}</span></div>
            <div style={{ maxHeight:320, overflowY:'auto' }}>
              {sortedIncidents.length === 0 ? (
                <div className="empty-state" style={{ padding:'1.5rem' }}><div className="icon">✅</div><p style={{ fontSize:'0.8rem' }}>No active incidents</p></div>
              ) : sortedIncidents.map(inc => (
                <div key={inc.id} onClick={() => setSelected(p => ({ ...p, incident: p.incident?.id===inc.id ? null : inc }))}
                  style={{ padding:'0.75rem 1rem', borderBottom:'1px solid var(--border)', cursor:'pointer', borderLeft:`4px solid ${severityColor(inc.severity)}`, background: selected.incident?.id===inc.id ? 'var(--bg-hover)' : 'transparent', transition:'all 0.15s' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:2 }}>
                    <span style={{ fontWeight:700, fontSize:'0.855rem' }}>{inc.type?.replace(/_/g,' ')}</span>
                    {inc.severity === 'CRITICAL' && <span style={{ color:'var(--danger)', fontSize:'0.72rem', fontWeight:700, animation:'blink 1s infinite' }}>🔴 CRITICAL</span>}
                  </div>
                  <div style={{ fontSize:'0.78rem', color:'var(--text-2)' }}>📍 {inc.location?.name}</div>
                  <div style={{ fontSize:'0.72rem', color:'var(--text-3)', marginTop:2 }}>{timeAgo(inc.createdAt)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding:0 }}>
            <div className="card-header">Available Units</div>
            <div style={{ maxHeight:220, overflowY:'auto' }}>
              {availableVehicles.length === 0 ? (
                <div className="empty-state" style={{ padding:'1.25rem' }}><div className="icon">🚑</div><p style={{ fontSize:'0.8rem' }}>All units deployed</p></div>
              ) : availableVehicles.map(v => (
                <div key={v.id} onClick={() => setSelected(p => ({ ...p, vehicle: p.vehicle?.vehicleId===v.vehicleId ? null : v }))}
                  style={{ padding:'0.65rem 1rem', borderBottom:'1px solid var(--border)', cursor:'pointer', background: selected.vehicle?.vehicleId===v.vehicleId ? 'var(--bg-hover)' : 'transparent', transition:'all 0.15s' }}>
                  <div style={{ fontWeight:700, fontSize:'0.855rem' }}>{V_ICONS[v.type]} {v.callSign}</div>
                  <div style={{ fontSize:'0.75rem', color:'var(--text-2)' }}>{v.type?.replace(/_/g,' ')} · {v.currentLocation?.address||'—'}</div>
                </div>
              ))}
            </div>
          </div>

          <button className="btn btn-danger" style={{ justifyContent:'center', padding:'0.85rem', fontSize:'0.95rem' }}
            onClick={dispatch} disabled={dispatching || !selected.incident || !selected.vehicle}>
            {dispatching ? <><span className="spinner" style={{ width:16, height:16, borderWidth:2 }} /> Dispatching…</> :
              selected.incident && selected.vehicle
                ? `🚑 Dispatch ${selected.vehicle.callSign} → ${selected.incident.location?.name?.split(' ')[0]}`
                : 'Select incident & vehicle to dispatch'}
          </button>

          {liveEvents.filter(e=>e.type==='dispatch').length > 0 && (
            <div className="card" style={{ padding:0 }}>
              <div className="card-header">Active Missions</div>
              {liveEvents.filter(e=>e.type==='dispatch').slice(0,4).map(e => (
                <div key={e.id} style={{ padding:'0.6rem 1rem', borderBottom:'1px solid var(--border)', fontSize:'0.78rem' }}>
                  <span style={{ color:'var(--warning)', fontWeight:700 }}>🚑 {e.data?.callSign}</span>
                  <span style={{ color:'var(--text-2)', marginLeft:8 }}>Dispatched {timeAgo(e.timestamp)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          <div className="card" style={{ padding:0, overflow:'hidden', flex:1 }}>
            <div className="card-header">Live Dispatch Map <span style={{ color:'var(--success)', fontSize:'0.72rem' }}>● Live</span></div>
            <LeafletMap incidents={activeIncidents} vehicles={liveVehicleList} height="480px" />
          </div>

          <div className="card" style={{ padding:0 }}>
            <div className="card-header">All Units</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:'0.5rem', padding:'0.75rem' }}>
              {liveVehicleList.map(v => (
                <div key={v.id} style={{ padding:'0.6rem', background:'var(--bg-surface)', borderRadius:9, border:`1px solid var(--border)` }}>
                  <div style={{ fontWeight:700, fontSize:'0.82rem' }}>{V_ICONS[v.type]} {v.callSign}</div>
                  <div style={{ fontSize:'0.72rem', color:STATUS_COLOR[v.status]||'var(--text-2)', fontWeight:700, textTransform:'uppercase', marginTop:2 }}>{v.status?.replace(/_/g,' ')}</div>
                  {v.speed > 0 && <div style={{ fontSize:'0.7rem', color:'var(--text-3)' }}>{v.speed} km/h</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}