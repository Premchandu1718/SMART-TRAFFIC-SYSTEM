// frontend/src/pages/transport/TransportFleet.js
import React, { useState } from 'react';
import { useBuses } from '../../contexts/BusContext';
import { useSocket } from '../../contexts/SocketContext';
import LeafletMap from '../../components/common/LeafletMap';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function TransportFleet() {
  const { buses, routes, fetchBuses } = useBuses();
  const { buses: liveBuses } = useSocket();
  const [filter, setFilter] = useState({ status:'', route:'' });
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ busId:'', registrationPlate:'', make:'Tata', model:'StarBus', year:2023, capacity:{ total:52, seated:40, standing:12 }, fuelType:'diesel' });
  const [saving, setSaving] = useState(false);

  const liveBusList = buses.map(b => {
    const live = liveBuses[b.busId];
    return live ? { ...b, currentLocation:{ lat:live.lat, lng:live.lng }, currentSpeed:live.speed, currentPassengers:live.passengers, nextStop:live.nextStop } : b;
  });

  // Backend BusStatus enum serializes as e.g. "ACTIVE" — compare case-insensitively
  // so this keeps working regardless of casing.
  const statusOf = (b) => (b.status || '').toLowerCase();

  const filtered = liveBusList.filter(b => {
    if (filter.status && statusOf(b) !== filter.status) return false;
    if (filter.route && b.assignedRoute?.id !== filter.route && b.assignedRoute !== filter.route) return false;
    return true;
  });

  const handleAdd = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/buses', form);
      toast.success('Bus added');
      fetchBuses(); setShowAdd(false);
      setForm({ busId:'', registrationPlate:'', make:'Tata', model:'StarBus', year:2023, capacity:{ total:52, seated:40, standing:12 }, fuelType:'diesel' });
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  };

  const updateStatus = async (id, status) => {
    try { await api.put(`/buses/${id}`, { status }); fetchBuses(); toast.success('Status updated'); }
    catch (_) { toast.error('Update failed'); }
  };

  const pct = (b) => Math.round(((b.currentPassengers || 0) / (b.capacityTotal || 52)) * 100);
  const pctColor = (p) => p >= 80 ? 'var(--danger)' : p >= 60 ? 'var(--warning)' : 'var(--success)';
  const STATUS_COLOR = { active:'var(--success)', maintenance:'var(--warning)', breakdown:'var(--danger)', inactive:'var(--text-3)' };

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">🚌 Fleet Map</h1><p className="page-sub">{filtered.filter(b=>statusOf(b)==='active').length} buses active · Live GPS updated every 3s</p></div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(s=>!s)}>+ Add Bus</button>
      </div>

      {showAdd && (
        <div className="card">
          <div style={{ fontWeight:700, marginBottom:'0.75rem', fontFamily:'var(--font-display)' }}>Add New Bus</div>
          <form onSubmit={handleAdd} style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:'0.75rem', alignItems:'end' }}>
            {[['busId','Bus ID','BUS-007'],['registrationPlate','Reg. Plate','TS-09-XX-0000'],['make','Make','Tata'],['model','Model','StarBus'],['year','Year','2023']].map(([k,l,p]) => (
              <div key={k}><label>{l}</label><input className="input" placeholder={p} value={form[k]} onChange={e => setForm(pr=>({...pr,[k]:e.target.value}))} required /></div>
            ))}
            <div><label>Fuel</label>
              <select className="input" value={form.fuelType} onChange={e => setForm(pr=>({...pr,fuelType:e.target.value}))}>
                {['diesel','cng','electric','hybrid'].map(f=><option key={f}>{f}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving} style={{ justifyContent:'center' }}>
              {saving ? <span className="spinner" style={{ width:14, height:14, borderWidth:2 }} /> : 'Add Bus'}
            </button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap' }}>
        <select className="input" value={filter.status} onChange={e => setFilter(p=>({...p,status:e.target.value}))} style={{ width:'auto' }}>
          <option value="">All Statuses</option>
          {['active','maintenance','breakdown','inactive'].map(s=><option key={s}>{s}</option>)}
        </select>
        <select className="input" value={filter.route} onChange={e => setFilter(p=>({...p,route:e.target.value}))} style={{ width:'auto' }}>
          <option value="">All Routes</option>
          {routes.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:'1.1rem' }}>
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div className="card-header">Live Bus Positions <span style={{ color:'var(--success)', fontSize:'0.72rem' }}>● GPS Live</span></div>
          <LeafletMap buses={filtered} height="480px" onBusClick={setSelected} />
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
          {selected && (
            <div className="card" style={{ borderColor:'var(--primary-border)' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.5rem' }}>
                <span style={{ fontWeight:700 }}>🚌 {selected.busId}</span>
                <button style={{ background:'none', border:'none', cursor:'pointer', color:'var(--text-2)' }} onClick={() => setSelected(null)}>✕</button>
              </div>
              {[['Plate', selected.registrationPlate], ['Route', selected.assignedRoute?.name||'—'], ['Driver', selected.assignedDriver?.name||'—'], ['Speed', `${selected.currentSpeed||0} km/h`], ['Next Stop', selected.nextStop||'—'], ['Passengers', `${selected.currentPassengers||0}/${selected.capacityTotal||52}`], ['Fuel', selected.fuelType]].map(([l,v]) => (
                <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'0.3rem 0', borderBottom:'1px solid var(--border)', fontSize:'0.82rem' }}>
                  <span style={{ color:'var(--text-2)' }}>{l}</span><span style={{ fontWeight:600 }}>{v}</span>
                </div>
              ))}
              <div style={{ marginTop:'0.6rem', height:8, borderRadius:4, background:'var(--bg-surface)' }}>
                <div style={{ height:'100%', width:`${pct(selected)}%`, background:pctColor(pct(selected)), borderRadius:4 }} />
              </div>
              <div style={{ fontSize:'0.72rem', color:'var(--text-3)', marginTop:2 }}>{pct(selected)}% occupied</div>
              <div style={{ display:'flex', gap:'0.4rem', marginTop:'0.75rem' }}>
                {['active','maintenance','inactive'].map(s => (
                  <button key={s} className="btn btn-sm btn-ghost" style={{ flex:1, justifyContent:'center', fontSize:'0.72rem', color: s===statusOf(selected)?'var(--primary)':'var(--text-2)' }}
                    onClick={() => updateStatus(selected.id, s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="card" style={{ padding:0, flex:1 }}>
            <div className="card-header">All Buses ({filtered.length})</div>
            <div style={{ maxHeight:380, overflowY:'auto' }}>
              {filtered.map(b => (
                <div key={b.id} onClick={() => setSelected(b)} style={{ padding:'0.65rem 1rem', borderBottom:'1px solid var(--border)', cursor:'pointer', transition:'background 0.15s', borderLeft:`3px solid ${STATUS_COLOR[statusOf(b)]||'var(--border)'}` }}
                  onMouseEnter={e=>e.currentTarget.style.background='var(--bg-hover)'}
                  onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:2 }}>
                    <span style={{ fontWeight:700, fontSize:'0.855rem' }}>{b.busId}</span>
                    <span style={{ fontSize:'0.7rem', color:STATUS_COLOR[statusOf(b)], fontWeight:700, textTransform:'uppercase' }}>{b.status}</span>
                  </div>
                  <div style={{ fontSize:'0.72rem', color:'var(--text-2)' }}>{b.assignedRoute?.name||'No route'}</div>
                  <div style={{ height:4, borderRadius:2, background:'var(--bg-surface)', marginTop:4 }}>
                    <div style={{ height:'100%', width:`${pct(b)}%`, background:pctColor(pct(b)), borderRadius:2, transition:'width 0.5s' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
