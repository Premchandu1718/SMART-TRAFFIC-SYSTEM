// frontend/src/pages/emergency/EmergencyVehicles.js
import React, { useState } from 'react';
import { useVehicles } from '../../contexts/VehicleContext';
import { useSocket } from '../../contexts/SocketContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const V_ICONS = { AMBULANCE:'🚑', FIRE_TRUCK:'🚒', POLICE_CAR:'🚔', RESCUE_UNIT:'🚁' };
const STATUS_COLORS = { AVAILABLE:'var(--success)', DISPATCHED:'var(--warning)', EN_ROUTE:'var(--danger)', ON_SCENE:'var(--danger)', RETURNING:'var(--info)', OFFLINE:'var(--text-3)', MAINTENANCE:'var(--warning)' };
const TYPES = ['AMBULANCE','FIRE_TRUCK','POLICE_CAR','RESCUE_UNIT'];
const STATUSES = ['AVAILABLE','DISPATCHED','EN_ROUTE','ON_SCENE','RETURNING','MAINTENANCE','OFFLINE'];

export default function EmergencyVehicles() {
  const { vehicles, fetchVehicles } = useVehicles();
  const { vehicles: liveVehicles } = useSocket();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ vehicleId:'', callSign:'', type:'AMBULANCE' });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  const liveList = vehicles.map(v => {
    const live = liveVehicles[v.vehicleId];
    return live ? { ...v, currentLocation:{ ...v.currentLocation, coordinates:{ lat:live.lat, lng:live.lng } }, speed:live.speed, status:live.status||v.status } : v;
  });

  const filtered = filter ? liveList.filter(v => v.type === filter || v.status === filter) : liveList;

  const handleAdd = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await api.post('/emergency/vehicles', form); fetchVehicles(); setShowAdd(false); setForm({ vehicleId:'', callSign:'', type:'AMBULANCE' }); toast.success('Vehicle added'); }
    catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  };

  const updateStatus = async (id, status) => {
    try { await api.put(`/emergency/vehicles/${id}`, { status }); fetchVehicles(); toast.success('Status updated'); }
    catch (_) { toast.error('Update failed'); }
  };

  const byType = (type) => filtered.filter(v => v.type === type);

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🚑 Vehicle Fleet</h1><p className="page-sub">{liveList.filter(v=>v.status==='AVAILABLE').length} available · {liveList.length} total</p></div>
        <div style={{ display:'flex', gap:'0.5rem' }}>
          <select className="input" value={filter} onChange={e=>setFilter(e.target.value)} style={{ width:'auto' }}>
            <option value="">All Vehicles</option>
            <option value="AMBULANCE">🚑 Ambulances</option>
            <option value="FIRE_TRUCK">🚒 Fire Trucks</option>
            <option value="POLICE_CAR">🚔 Police Cars</option>
            <option value="AVAILABLE">Available</option>
            <option value="DISPATCHED">Dispatched</option>
          </select>
          <button className="btn btn-primary btn-sm" onClick={()=>setShowAdd(s=>!s)}>+ Add Vehicle</button>
        </div>
      </div>

      {showAdd && (
        <div className="card">
          <div style={{ fontWeight:700, marginBottom:'0.75rem', fontFamily:'var(--font-display)' }}>Add New Vehicle</div>
          <form onSubmit={handleAdd} style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap', alignItems:'flex-end' }}>
            <div style={{ flex:'1 1 140px' }}><label>Vehicle ID</label><input className="input" placeholder="AMB-HYD-003" value={form.vehicleId} onChange={e=>setForm(p=>({...p,vehicleId:e.target.value}))} required /></div>
            <div style={{ flex:'1 1 140px' }}><label>Call Sign</label><input className="input" placeholder="Alpha-3" value={form.callSign} onChange={e=>setForm(p=>({...p,callSign:e.target.value}))} required /></div>
            <div style={{ flex:'1 1 140px' }}><label>Type</label>
              <select className="input" value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))}>
                {TYPES.map(t=><option key={t} value={t}>{t.replace(/_/g,' ')}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving} style={{ justifyContent:'center' }}>
              {saving ? <span className="spinner" style={{ width:14, height:14, borderWidth:2 }} /> : 'Add'}
            </button>
          </form>
        </div>
      )}

      {TYPES.map(type => {
        const list = byType(type);
        if (!list.length && filter && filter !== type) return null;
        return (
          <div key={type} className="card" style={{ padding:0 }}>
            <div className="card-header">{V_ICONS[type]} {type.replace(/_/g,' ')}S <span style={{ color:'var(--text-3)' }}>{list.length}</span></div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:'0.75rem', padding:'0.75rem' }}>
              {list.length === 0 ? <div style={{ color:'var(--text-3)', fontSize:'0.82rem', padding:'0.5rem' }}>No vehicles</div>
              : list.map(v => (
                <div key={v.id} style={{ padding:'0.9rem', background:'var(--bg-surface)', borderRadius:10, border:'1px solid var(--border)' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.4rem' }}>
                    <span style={{ fontWeight:700 }}>{V_ICONS[v.type]} {v.callSign}</span>
                    <span style={{ color:STATUS_COLORS[v.status]||'var(--text-2)', fontWeight:700, fontSize:'0.72rem', textTransform:'uppercase' }}>{v.status?.replace(/_/g,' ')}</span>
                  </div>
                  <div style={{ fontSize:'0.75rem', color:'var(--text-2)', marginBottom:'0.4rem' }}>{v.vehicleId}</div>
                  <div style={{ fontSize:'0.75rem', color:'var(--text-2)' }}>📍 {v.currentLocation?.address || `${v.currentLocation?.coordinates?.lat?.toFixed(4)}, ${v.currentLocation?.coordinates?.lng?.toFixed(4)}`}</div>
                  {v.speed > 0 && <div style={{ fontSize:'0.72rem', color:'var(--text-3)' }}>⚡ {v.speed} km/h</div>}
                  {v.greenCorridor?.isActive && <div style={{ fontSize:'0.72rem', color:'var(--success)', fontWeight:700, marginTop:3 }}>🟢 Green Corridor Active</div>}
                  <select className="input" value={v.status} onChange={e=>updateStatus(v.id,e.target.value)} style={{ marginTop:'0.5rem', padding:'3px 6px', fontSize:'0.75rem' }}>
                    {STATUSES.map(s=><option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}